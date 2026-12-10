/**
 * @file Adjustments to Slidev's click directives (`v-click`, `v-after`, `v-click-hide`, `v-mark`):
 * nested directives are resolved in document order (and nested absolute clicks count in the
 * sequence), and `v-mark` annotations without a color of their own use the theme's accent.
 */

import type {ClicksContext} from "@slidev/types";
import {type App, type DirectiveBinding, isVNode, type ObjectDirective, type VNode} from "vue";

/**
 * A directive's `mounted` hook
 */
type MountedHook = NonNullable<ObjectDirective<HTMLElement, unknown>["mounted"]>;

/**
 * A directive's `unmounted` hook
 */
type UnmountedHook = NonNullable<ObjectDirective<HTMLElement, unknown>["unmounted"]>;

/**
 * Directives that register a click and reveal (or hide) their element
 */
const CLICK_DIRECTIVES = ["after", "click", "click-hide"];

/**
 * `v-mark` modifiers that are not colors: the annotation types and their aliases (see
 * `@slidev/client/modules/v-mark.ts`)
 */
const MARK_TYPES = new Set([
  "box",
  "bracket",
  "circle",
  "cross",
  "crossed",
  "crossed-off",
  "highlight",
  "line-through",
  "linethrough",
  "strike",
  "strike-through",
  "underline",
]);

/**
 * `v-mark` modifiers that are neither types nor colors (`delay300`, `op50`, ...)
 */
const MARK_OPTION = /^(?:delay|op|opacity)-?\d*$/u;

/**
 * Key under which Slidev provides a slide's click context (`injectionClicksContext` in
 * `@slidev/client/constants.ts`, which the package does not export)
 */
const CLICKS_CONTEXT = "$$slidev-clicks-context";

/**
 * Click gap registered by `advanceTo` for an element
 */
interface Gap {
  /**
   * Click context the gap is registered in
   */
  context: ClicksContext;

  /**
   * Identifier of the gap in the context
   */
  id: string;
}

/**
 * Click gaps registered for nested absolute clicks, by element
 */
const gaps = new WeakMap<Element, Gap>();

/**
 * Number of click gaps registered so far (makes their identifiers unique)
 */
let gapCount = 0;

/**
 * Directives waiting for an enclosing click element to register first, by that element
 */
const pending = new WeakMap<Element, (() => void)[]>();

/**
 * Path of vnodes from `vnode` down to the element vnode rendering `target`
 * @param vnode Vnode to search
 * @param target Element to find
 * @returns The vnodes enclosing `target` (outermost first), or `undefined` if it is not in `vnode`
 */
const vnodePath = (vnode: VNode, target: Element): VNode[] | undefined => {
  if (typeof vnode.type === "string") {
    if (vnode.el === target) {
      return [];
    }

    // An element that does not contain the target cannot lead to it
    if (!(vnode.el instanceof Node) || !vnode.el.contains(target)) {
      return undefined;
    }
  }

  const children: unknown[] = [];
  if (vnode.component !== null) {
    children.push(vnode.component.subTree);
  } else if (vnode.suspense !== null) {
    children.push(vnode.suspense.activeBranch);
  } else if (Array.isArray(vnode.children)) {
    children.push(...vnode.children);
  }

  for (const child of children) {
    if (isVNode(child)) {
      const path = vnodePath(child, target);
      if (path !== undefined) {
        return [vnode, ...path];
      }
    }
  }
  return undefined;
};

/**
 * Nearest element enclosing a directive's element that has a click directive of its own
 * @param el Element of the directive
 * @param binding Directive binding
 * @param clicks Click directives
 * @returns The enclosing element, or `undefined` if there is none
 */
const clickAncestor = (el: Element, binding: DirectiveBinding, clicks: Set<unknown>) => {
  const root = binding.instance?.$.subTree;
  const path = root === undefined ? undefined : vnodePath(root, el);

  const ancestor = path?.findLast(vnode => vnode.dirs?.some(dir => clicks.has(dir.dir)) === true)
    ?.el as unknown;
  return ancestor instanceof Element ? ancestor : undefined;
};

/**
 * Give a `v-mark` the theme's colors unless it has a color of its own (a color modifier, or a
 * `class` or `color` option), by adding `il-mark` classes to the annotation
 * @param binding Directive binding
 * @returns Binding to pass to Slidev's directive
 */
const markBinding = (binding: DirectiveBinding): DirectiveBinding => {
  const value: unknown = binding.value;
  const options: Record<string, unknown> =
    typeof value === "object" && value !== null && !Array.isArray(value) ? {...value} : {at: value};

  const colorModifier = Object.keys(binding.modifiers).some(
    modifier => modifier !== "hide" && !MARK_TYPES.has(modifier) && !MARK_OPTION.test(modifier),
  );
  if (colorModifier || options["class"] !== undefined || options["color"] !== undefined) {
    return binding;
  }

  const highlight = options["type"] === "highlight" || binding.modifiers["highlight"] === true;
  options["class"] = highlight ? "il-mark il-mark-highlight" : "il-mark";
  return {...binding, value: options};
};

/**
 * Absolute click of a directive (`v-click="3"`, `v-mark="{at: 3}"`)
 * @param binding Directive binding
 * @returns The click, or `undefined` for relative clicks, ranges and missing values
 */
const absoluteClick = (binding: DirectiveBinding) => {
  const value: unknown = binding.value;
  const at: unknown =
    typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)["at"]
      : value;

  if (typeof at === "number") {
    return at;
  }
  return typeof at === "string" && /^\d+$/u.test(at) ? Number(at) : undefined;
};

/**
 * Click context of the slide a directive is on
 * @param binding Directive binding
 * @returns The click context, or `undefined` outside slides
 */
const clicksContext = (binding: DirectiveBinding) => {
  // Read like Slidev's own `directiveInject`: `provides` is not part of Vue's public types
  const instance = binding.instance?.$ as {provides?: Record<string, unknown>} | undefined;
  const context = instance?.provides?.[CLICKS_CONTEXT] as {value?: ClicksContext} | undefined;
  return context?.value;
};

/**
 * Make an absolute click nested in a click element count in the slide's sequence: later relative
 * clicks come after it (Slidev ignores absolute clicks when it numbers relative ones, so in a
 * `<v-clicks>` list, the item after `v-mark="3"` would also appear on click 3)
 * @param el Element of the directive
 * @param binding Directive binding
 */
const advanceTo = (el: Element, binding: DirectiveBinding) => {
  const at = absoluteClick(binding);
  const context = clicksContext(binding);
  if (at === undefined || context === undefined) {
    return;
  }

  // A gap of the missing clicks, like Slidev's `<v-click-gap>`
  const delta = at - context.currentOffset;
  if (delta <= 0) {
    return;
  }
  gapCount += 1;
  const id = `il-click-gap-${gapCount}`;
  context.register(id, {delta, max: at});
  gaps.set(el, {context, id});
};

/**
 * Wrap a directive's `mounted` hook so that, inside an element with a click directive, it runs
 * after that element's own hook
 * @param hook Original hook
 * @param clicks Click directives
 * @param transform Adjusts the binding before it is passed to the original hook
 * @returns Wrapped hook
 */
const ordered =
  (
    hook: MountedHook,
    clicks: Set<unknown>,
    transform: (binding: DirectiveBinding) => DirectiveBinding = binding => binding,
  ): MountedHook =>
  (el, binding, vnode, prevVNode) => {
    // Vue mounts children before their parents, so Slidev would number a click nested in a
    // `<v-clicks>` item (or any `v-click` element) before the item itself. Directives applied by
    // `<v-clicks>` (and `<v-click>`) keep that order: their relative steps are computed for it
    // (e.g. negative steps back to a parent item with `depth`). They are the ones with an empty
    // argument; a directive written in a slide has none.
    const ancestor = binding.arg === "" ? undefined : clickAncestor(el, binding, clicks);

    const run = () => {
      hook(el, transform(binding), vnode, prevVNode);
      if (ancestor !== undefined) {
        advanceTo(el, binding);
      }

      // Directives inside this element waited for it to register
      const waiting = pending.get(el) ?? [];
      pending.delete(el);
      for (const next of waiting) {
        next();
      }
    };

    if (ancestor === undefined) {
      run();
      return;
    }
    pending.set(ancestor, [...(pending.get(ancestor) ?? []), run]);
  };

/**
 * Wrap a directive's `unmounted` hook to remove the gap `advanceTo` registered for its element
 * @param hook Original hook
 * @returns Wrapped hook
 */
const withGapRemoval =
  (hook: UnmountedHook | undefined): UnmountedHook =>
  (el, binding, vnode, prevVNode) => {
    hook?.(el, binding, vnode, prevVNode);

    const gap = gaps.get(el);
    if (gap !== undefined) {
      gap.context.unregister(gap.id);
      gaps.delete(el);
    }
  };

/**
 * Adjust Slidev's click directives (call after Slidev has installed them)
 * @param app Vue app
 */
export const setupClicks = (app: App) => {
  const directives = new Map<string, ObjectDirective<HTMLElement, unknown>>();
  for (const name of [...CLICK_DIRECTIVES, "mark"]) {
    const directive = app.directive(name);
    if (typeof directive === "object") {
      directives.set(name, directive as ObjectDirective<HTMLElement, unknown>);
    }
  }

  const clicks = new Set<unknown>(
    CLICK_DIRECTIVES.map(name => directives.get(name)).filter(Boolean),
  );

  // The directive objects are changed in place: templates resolve them from the app, and
  // registering a directive again would only warn
  for (const [name, directive] of directives) {
    if (directive.mounted !== undefined) {
      directive.mounted = ordered(
        directive.mounted,
        clicks,
        name === "mark" ? markBinding : undefined,
      );
      directive.unmounted = withGapRemoval(directive.unmounted);
    }
  }
};
