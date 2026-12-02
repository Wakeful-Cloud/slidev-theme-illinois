/**
 * @file Exports README screenshots of the example deck. Every slide with a `screenshot: <path>`
 * frontmatter field (e.g. `layouts/cover`) is saved as `docs/screenshots/<path>.png` (light mode)
 * and `docs/screenshots/<path>-dark.png` (dark mode); `screenshotMode: light` or `dark` exports
 * only that mode (so two slides can share one light/dark pair).
 */

import {spawnSync} from "node:child_process";
import {copyFile, mkdir, mkdtemp, readdir, readFile, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import path from "node:path";
import {parseSync} from "@slidev/parser";

/**
 * Repository root (the script may be run from any directory)
 */
const ROOT = path.join(import.meta.dirname, "..");

/**
 * Deck the screenshots are taken from
 */
const DECK = path.join(ROOT, "example.md");

/**
 * Output directory
 */
const OUTPUT = path.join(ROOT, "docs", "screenshots");

/**
 * Color mode and the suffix of its file names
 */
const MODES = [
  {flags: [], mode: "light", suffix: ""},
  {flags: ["--dark"], mode: "dark", suffix: "-dark"},
] as const;

/**
 * Screenshot path: lowercase segments separated by slashes
 */
const PATH_RE = /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/u;

// Output file (relative to OUTPUT) of each slide number per mode (hidden and disabled slides get no
// number, as in Slidev)
const deck = parseSync(await readFile(DECK, "utf8"), DECK);
const targets = new Map<string, Map<number, string>>(MODES.map(({mode}) => [mode, new Map()]));
const claimed = new Set<string>();
let number = 0;
for (const slide of deck.slides) {
  const frontmatter = slide.frontmatter as Record<string, unknown>;
  if (frontmatter["hide"] === true || frontmatter["disabled"] === true) {
    continue;
  }
  number += 1;

  const name = frontmatter["screenshot"];
  if (name === undefined) {
    continue;
  }
  if (typeof name !== "string" || !PATH_RE.test(name)) {
    throw new Error(`Slide ${number}: invalid screenshot path ${JSON.stringify(name)}`);
  }

  const only = frontmatter["screenshotMode"];
  for (const {mode, suffix} of MODES) {
    if (only !== undefined && only !== mode) {
      continue;
    }
    const file = `${name}${suffix}.png`;
    if (claimed.has(file)) {
      throw new Error(`Slide ${number}: ${file} is already taken by another slide`);
    }
    claimed.add(file);
    targets.get(mode)?.set(number, file);
  }
}
if (claimed.size === 0) {
  throw new Error(`No slides with a "screenshot" frontmatter field in ${DECK}`);
}

// Export everything first, so a failed export leaves the existing screenshots untouched
const exported = new Map<string, string>();
const temps: string[] = [];

try {
  for (const {flags, mode} of MODES) {
    const slides = targets.get(mode) ?? new Map<number, string>();
    // oxlint-disable-next-line no-await-in-loop -- exports run one after another
    const temp = await mkdtemp(path.join(tmpdir(), "slidev-screenshots-"));
    temps.push(temp);

    // Export only the named slides at 1x scale (980 x 552)
    const result = spawnSync(
      "slidev",
      [
        "export",
        DECK,
        "--format",
        "png",
        "--output",
        temp,
        "--range",
        [...slides.keys()].join(","),
        "--scale",
        "1",
        ...flags,
      ],
      {cwd: ROOT, stdio: "inherit"},
    );
    if (result.status !== 0) {
      throw new Error(`slidev export failed with exit code ${String(result.status)}`);
    }

    // Exported files are named `<slide number>.png`
    // oxlint-disable-next-line no-await-in-loop
    for (const file of await readdir(temp)) {
      const target = slides.get(Number.parseInt(file, 10));
      if (target !== undefined) {
        exported.set(target, path.join(temp, file));
      }
    }
  }

  // Replace the output directory so renamed or removed screenshots don't linger (files are copied,
  // since the temporary directories may be on another file system)
  await rm(OUTPUT, {force: true, recursive: true});
  await mkdir(OUTPUT, {recursive: true});
  for (const [target, file] of exported) {
    // oxlint-disable-next-line no-await-in-loop
    await mkdir(path.dirname(path.join(OUTPUT, target)), {recursive: true});
    // oxlint-disable-next-line no-await-in-loop
    await copyFile(file, path.join(OUTPUT, target));
  }
} finally {
  for (const temp of temps) {
    // oxlint-disable-next-line no-await-in-loop
    await rm(temp, {force: true, recursive: true});
  }
}
