import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const version=JSON.parse(readFileSync("package.json","utf8")).version;
const build=createHash("sha256");
for (const dir of ["app","src","public","desktop"]) {
  for (const file of readdirSync(dir,{recursive:true,encoding:"utf8"}).sort()) {
    if(!/\.(css|tsx?|mjs|html)$/.test(file)||/ 2\.|^pyodide\//.test(file))continue;
    build.update(dir+"/"+file).update(readFileSync(dir+"/"+file));
  }
}
export default defineConfig({
  define:{__SKOLEPYTHON_BUILD__: JSON.stringify(version+" · "+build.digest("hex").slice(0,8))},
  base: "./",
  plugins: [react()],
  publicDir: "public",
  build: {
    outDir: "github-dist",
    emptyOutDir: true,
  },
});
