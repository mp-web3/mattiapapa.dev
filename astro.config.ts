import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { SITE } from "./src/config";
import { redirects } from "./vercel.json";

const legacyPaths = Object.fromEntries(
  redirects.map(({ source, destination }) => [source, destination])
);

export default defineConfig({
  site: SITE.website,
  redirects: legacyPaths,
  integrations: [
    sitemap({
      filter: url => !(new URL(url).pathname.replace(/\/$/, "") in legacyPaths),
    }),
  ],
});
