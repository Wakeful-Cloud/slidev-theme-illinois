/**
 * @file Type-checks the theme with vue-tsc. Slidev ships its client as TypeScript source, which
 * does not pass this repository's strict compiler options, so diagnostics inside `node_modules`
 * are ignored; any diagnostic in the theme's own files fails the check.
 */

import {spawnSync} from "node:child_process";

// Run vue-tsc (available on PATH when invoked through `npm run`)
const result = spawnSync("vue-tsc", ["--noEmit", "--pretty", "false"], {encoding: "utf8"});
if (result.error !== undefined) {
  throw result.error;
}

// A killed process (e.g. out of memory) may print nothing, which would look like a pass
if (result.signal !== null) {
  throw new Error(`vue-tsc was terminated by ${result.signal}`);
}

// Group the output into diagnostics: each starts at column 0, continuation lines are indented
const diagnostics: string[][] = [];
for (const line of `${result.stdout}${result.stderr}`.split("\n")) {
  if (line.trim() === "") {
    continue;
  }
  if (/^\s/u.test(line) && diagnostics.length > 0) {
    diagnostics.at(-1)?.push(line);
  } else {
    diagnostics.push([line]);
  }
}

// Keep only diagnostics in the theme's own files
const own = diagnostics.filter(
  ([first]) => first !== undefined && !first.startsWith("node_modules/"),
);

for (const diagnostic of own) {
  process.stderr.write(`${diagnostic.join("\n")}\n`);
}
process.stdout.write(
  `${own.length} type error(s) in theme files (${diagnostics.length - own.length} ignored in dependencies)\n`,
);
process.exitCode = own.length > 0 ? 1 : 0;
