import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
// Stamps a fresh build id into the service worker so each deployment gets its own cache.
const stampSW = () => ({ name: "stamp-sw", apply: "build", closeBundle() {
  const f = path.resolve("dist/service-worker.js");
  if (fs.existsSync(f)) fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("__BUILD_ID__", Date.now().toString(36)));
} });
export default defineConfig({ base: "./", plugins: [react(), stampSW()] });
