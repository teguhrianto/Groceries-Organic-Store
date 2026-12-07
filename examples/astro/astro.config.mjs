import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://freshcery.example.com",
  vite: {
    plugins: [tailwindcss()],
  },
});
