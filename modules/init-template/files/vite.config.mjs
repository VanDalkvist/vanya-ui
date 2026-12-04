import {defineConfig} from "vite";
import tailwindcss from "@tailwindcss/vite";
import {fileURLToPath} from "node:url";
export default defineConfig({plugins:[tailwindcss()],build:{rollupOptions:{input:{home:fileURLToPath(new URL("./index.html",import.meta.url)),about:fileURLToPath(new URL("./about/index.html",import.meta.url))}}}});
