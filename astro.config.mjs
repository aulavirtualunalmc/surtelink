// @ts-check
import react from "@astrojs/react";
import svelte from "@astrojs/svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  // Cambia esta URL por tu dominio real antes de publicar.
  site: "https://tunegocio.com",
  integrations: [react(), svelte()],
  vite: {
    plugins: [tailwindcss()],
  },
  devToolbar: { enabled: false },
});
