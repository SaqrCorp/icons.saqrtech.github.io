import fs from "node:fs";
import path from "node:path";
import { compile } from "svelte/compiler";

const generatedDir = path.resolve("src/generated");
const iconDir = path.join(generatedDir, "icons");
const componentPaths = [
  path.join(generatedDir, "SaqrIcon.svelte"),
  ...fs
    .readdirSync(iconDir)
    .filter((file) => file.endsWith(".svelte"))
    .map((file) => path.join(iconDir, file)),
];

for (const filename of componentPaths) {
  const source = fs.readFileSync(filename, "utf8");
  const { warnings } = compile(source, { filename, generate: "client" });
  for (const warning of warnings) {
    console.warn(`${filename}: ${warning.message}`);
  }
}

console.log(`Compiled ${componentPaths.length} generated Svelte components.`);
