/**
 * @file Adjustments to Slidev's click directives (`v-click`, `v-after`, `v-click-hide`, `v-mark`):
 * nested directives are resolved in document order (and nested absolute clicks reserve their click),
 * and `v-mark` annotations without a color of their own use the theme's accent.
 */

import type {ClicksContext, ClicksInfo} from "@slidev/types";
import {
  type App,
  computed,
  type DirectiveBinding,
  isVNode,
  type ObjectDirective,
  type VNode,
} from "vue";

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
 * A click reserved by an absolute click nested in a click element
 */
interface Reservation {
  /**
   * Reserved click
   */
  at: number;

  /**
   * Click context the click is reserved in
   */
  context: ClicksContext;
}

/**
 * Reserved clicks per click context, with the number of directives reserving each
 */
const reservations = new WeakMap<ClicksContext, Map<number, number>>();

/**
 * Reservation made by an element's directive
 */
const reservedBy = new WeakMap<Element, Reservation>();

/**
 * Directives waiting for an enclosing click element to register first, by that element
 */
const pending = new WeakMap<Element, (() => void)[]>();

/**
 * Elements whose click directive has registered (a directive mounted later, e.g. behind `v-if`,
 * must not wait for them)
 */
const registered = new WeakSet<Element>();

/**
 * A component instance as Slidev's `directiveInject` reads it (`provides` is not part of Vue's
 * public types)
 */
interface ProvidingInstance {
  /**
   * Parent instance
   */
  parent: ProvidingInstance | null;

  /**
   * Values provided to this instance and its descendants
   */
  provides?: Record<string, unknown>;

  /**
   * Rendered vnode tree
   */
  subTree: VNode;
}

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
  // Search from the component that provides the slide's click context, so directives in a
  // component's own template find click elements of the slide around the component
  let instance = binding.instance?.$ as ProvidingInstance | undefined;
  const context = instance?.provides?.[CLICKS_CONTEXT];
  while (instance?.parent && instance.parent.provides?.[CLICKS_CONTEXT] === context) {
    instance = instance.parent;
  }

  const path = instance === undefined ? undefined : vnodePath(instance.subTree, el);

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
  const instance = binding.instance?.$ as ProvidingInstance | undefined;
  const context = instance?.provides?.[CLICKS_CONTEXT] as {value?: ClicksContext} | undefined;
  return context?.value;
};

/**
 * Whether a click value is relative (`+1`, `-1`, or none, which Slidev reads as `+1`)
 * @param at Click value
 * @returns Whether the value is relative
 */
const isRelative = (at: unknown) =>
  at === undefined ||
  at === null ||
  at === true ||
  at === "true" ||
  (typeof at === "string" && /^[+-]/u.test(at));

/**
 * Step of a relative click value
 * @param at Click value
 * @returns The step (`+1` is 1), or `undefined` for absolute values and ranges
 */
const relativeStep = (at: unknown) => {
  if (at === undefined || at === null || at === true || at === "true") {
    return 1;
  }
  return typeof at === "string" && /^[+-]\d+$/u.test(at) ? Number(at) : undefined;
};

/**
 * Move a click Slidev computed past the reserved clicks, so relative clicks fill the clicks that
 * nested absolute clicks have not reserved
 * @param natural Click computed by Slidev
 * @param reserved Reserved clicks
 * @returns Click
 */
const remap = (natural: number, reserved: Map<number, number>) => {
  let result = natural;
  for (const at of [...reserved.keys()].toSorted((a, b) => a - b)) {
    if (at <= result) {
      result += 1;
    }
  }
  return result;
};

/**
 * Move a relative click's info past the reserved clicks
 * @param info Info computed by Slidev
 * @param reserved Reserved clicks
 * @param context Click context
 * @returns Adjusted info (`delta` is kept: Slidev numbers the following clicks from it)
 */
const shift = (
  info: ClicksInfo | null,
  reserved: Map<number, number>,
  context: ClicksContext,
): ClicksInfo | null => {
  if (info === null) {
    return info;
  }

  const start = remap(info.start, reserved);
  const end = Number.isFinite(info.end) ? remap(info.end, reserved) : info.end;
  const max = remap(info.max, reserved);
  if (start === info.start && end === info.end && max === info.max) {
    return info;
  }

  return {
    ...info,
    currentOffset: computed(() => context.current - start),
    end,
    isActive: computed(() => context.current >= start && context.current < end),
    isCurrent: computed(() => context.current === start),
    max,
    start,
  };
};

/**
 * Reserved clicks of a click context; the first call makes the context's relative clicks skip them
 * @param context Click context
 * @returns Reserved clicks
 */
const reservationsOf = (context: ClicksContext) => {
  const existing = reservations.get(context);
  if (existing !== undefined) {
    return existing;
  }

  const reserved = new Map<number, number>();
  reservations.set(context, reserved);

  // Infos handed out below (already moved past the reserved clicks)
  const handedOut = new WeakSet<object>();

  /**
   * Remember an info handed out
   * @param info Info
   * @returns The same info
   */
  const handOut = (info: ClicksInfo | null) => {
    if (info !== null) {
      handedOut.add(info);
    }
    return info;
  };

  // Slidev's `calculate` calls these through the context object, so replacing them covers every
  // directive and component (including `<v-clicks>` items and `<MathMorph>`)
  const {calculateRange, calculateSince, register} = context;
  context.calculateSince = (at, size) => {
    const info = calculateSince(at, size);
    return handOut(isRelative(at) ? shift(info, reserved, context) : info);
  };
  context.calculateRange = at => {
    const info = calculateRange(at);
    return handOut(Array.isArray(at) && isRelative(at[0]) ? shift(info, reserved, context) : info);
  };

  // `<v-click-gap>` (also the one closing every `<v-clicks>`) registers a last click it computed
  // from the running offset itself; move it past the reserved clicks too, or the slide would end
  // before its last blank clicks
  context.register = (el, info) => {
    const own = info === null || handedOut.has(info);
    register(el, own ? info : {...info, max: remap(info.max, reserved)});
  };
  return reserved;
};

/**
 * Reserve the click of an absolute click nested in a click element, so later relative clicks skip
 * it (Slidev ignores absolute clicks when it numbers relative ones, so in a `<v-clicks>` list, the
 * item after `v-mark="3"` would also appear on click 3). A click that relative clicks have
 * already reached is not reserved (it would only leave a hole later on). Call it before the
 * directive registers its own click
 * @param el Element of the directive
 * @param binding Directive binding
 */
const reserve = (el: Element, binding: DirectiveBinding) => {
  const at = absoluteClick(binding);
  const context = clicksContext(binding);

  // `v-click="3"` and `v-mark="3"` on one element share its click (Slidev keys clicks by element),
  // and a second reservation would outlive the element: only the first is released on unmount
  if (at === undefined || context === undefined || reservedBy.has(el)) {
    return;
  }

  // Other reservations do not count as reached: `v-mark="7"` after `v-click="9"` still reserves 7
  const reached = [...context.maxMap]
    .filter(([key]) => typeof key === "string" || !reservedBy.has(key))
    .map(([, max]) => max);
  if (at <= Math.max(0, ...reached)) {
    return;
  }

  const reserved = reservationsOf(context);
  reserved.set(at, (reserved.get(at) ?? 0) + 1);
  reservedBy.set(el, {at, context});
};

/**
 * Turn a relative click nested in a click element into an absolute one after the element's nested
 * clicks when Slidev numbered those first: `<v-clicks depth="2">` numbers an item's sub-items
 * before the item, so a relative click in the item's own text would land on the first sub-item.
 * The absolute click is then reserved like any other
 * @param ancestor Enclosing click element (already registered)
 * @param binding Directive binding
 * @returns The binding to use
 */
const afterNestedClicks = (ancestor: Element, binding: DirectiveBinding): DirectiveBinding => {
  const value: unknown = binding.value;
  const object = typeof value === "object" && value !== null && !Array.isArray(value);
  const step = relativeStep(object ? (value as Record<string, unknown>)["at"] : value);
  const context = clicksContext(binding);
  if (step === undefined || step < 1 || context === undefined) {
    return binding;
  }

  // Highest relative click registered inside the enclosing element so far (absolute clicks keep
  // their own place)
  const nested = [...context.maxMap]
    .filter(
      ([key]) =>
        key instanceof Element &&
        key !== ancestor &&
        ancestor.contains(key) &&
        !reservedBy.has(key),
    )
    .map(([, max]) => max);
  const last = Math.max(0, ...nested);

  // Where Slidev would put the click; only a collision needs the absolute click
  const reserved = reservations.get(context);
  const natural = context.currentOffset + step;
  const expected = reserved === undefined ? natural : remap(natural, reserved);
  if (last < expected) {
    return binding;
  }

  // The first free click after them (`reserve` then reserves it)
  let at = last + step;
  while (reserved?.has(at) === true) {
    at += 1;
  }
  return {...binding, value: object ? {...(value as Record<string, unknown>), at} : at};
};

/**
 * Wrap a directive's `mounted` hook so that, inside an element with a click directive, it runs
 * after that element's own hook
 * @param hook Original hook
 * @param clicks Click directives
 * @param isClick Whether the directive is a click directive (directives inside its element wait
 * for it)
 * @param transform Adjusts the binding before it is passed to the original hook
 * @returns Wrapped hook
 */
const ordered =
  (
    hook: MountedHook,
    clicks: Set<unknown>,
    isClick: boolean,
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
      const placed = ancestor === undefined ? binding : afterNestedClicks(ancestor, binding);
      if (ancestor !== undefined) {
        reserve(el, placed);
      }
      hook(el, transform(placed), vnode, prevVNode);
      if (!isClick) {
        return;
      }

      // Directives inside this element waited for its click to register (only click directives
      // release them: a `v-mark` on the same element may run first)
      registered.add(el);
      const waiting = pending.get(el) ?? [];
      pending.delete(el);
      for (const next of waiting) {
        next();
      }
    };

    // An enclosing element that has already registered (this directive mounted later, e.g.
    // behind `v-if`) releases nothing anymore
    if (ancestor === undefined || registered.has(ancestor)) {
      run();
      return;
    }
    pending.set(ancestor, [...(pending.get(ancestor) ?? []), run]);
  };

/**
 * Wrap a directive's `unmounted` hook to release the click its element reserved
 * @param hook Original hook
 * @returns Wrapped hook
 */
const withRelease =
  (hook: UnmountedHook | undefined): UnmountedHook =>
  (el, binding, vnode, prevVNode) => {
    hook?.(el, binding, vnode, prevVNode);

    const reservation = reservedBy.get(el);
    if (reservation === undefined) {
      return;
    }
    reservedBy.delete(el);

    const reserved = reservations.get(reservation.context);
    const count = reserved?.get(reservation.at) ?? 0;
    if (count > 1) {
      reserved?.set(reservation.at, count - 1);
    } else {
      reserved?.delete(reservation.at);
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
        CLICK_DIRECTIVES.includes(name),
        name === "mark" ? markBinding : undefined,
      );
      directive.unmounted = withRelease(directive.unmounted);
    }
  }
};
