import { cp, mkdir } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const examples = ["next", "astro", "vue", "vanilla"];
const folders = ["products", "editorial", "brand"];

for (const example of examples) {
  for (const folder of folders) {
    const from = new URL(`assets/${folder}/`, root);
    const to = new URL(`examples/${example}/public/${folder}/`, root);
    await mkdir(to, { recursive: true });
    await cp(from, to, {
      recursive: true,
      filter: (source) => !source.endsWith(".DS_Store"),
    });
  }
}

console.log(`Synced brand, product and editorial assets to ${examples.length} examples.`);
