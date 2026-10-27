import type { NextConfig } from "next";

// Set by the GitHub Pages workflow. Empty during local dev, so the app stays at /.
const pagesBasePath = process.env.PAGES_BASE_PATH
const basePath = pagesBasePath && pagesBasePath !== "/" ? pagesBasePath : undefined

const nextConfig: NextConfig = {
  output: "export",
  ...(basePath ? { basePath } : {}),
  // The dev server listens on 0.0.0.0, while the browser uses 127.0.0.1.
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  devIndicators: {
    position: "bottom-right",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
