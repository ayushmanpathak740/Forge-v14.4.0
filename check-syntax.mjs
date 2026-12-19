import { readdir, readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
const dir = new URL("../scripts/", import.meta.url);
const files = (await readdir(dir)).filter(name => name.endsWith(".js")).sort();
let failed = false;
let combined = "";
for (const file of files) {
  const path = new URL(file, dir);
  const source = await readFile(path, "utf8");
  combined += `\n/* ${file} */\n${source}\n`;
  const result = spawnSync(process.execPath, ["--check", path.pathname], { encoding: "utf8" });
  if (result.status !== 0) {
    failed = true;
    process.stderr.write(`FAIL ${file}\n${result.stderr}\n`);
  } else {
    process.stdout.write(`PASS ${file}\n`);
  }
}
const combinedResult = spawnSync(process.execPath, ["--check", "-"], { input: combined, encoding: "utf8" });
if (combinedResult.status !== 0) {
  failed = true;
  process.stderr.write(`FAIL combined classic-script global scope\n${combinedResult.stderr}\n`);
} else {
  process.stdout.write("PASS combined classic-script global scope (cross-file binding conflicts)\n");
}
if (failed) process.exitCode = 1;
