import createMDX from "@next/mdx";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {};

const withMDX = createMDX({
  options: {
    // Turbopack takes plugins as module paths, not functions.
    rehypePlugins: [
      fileURLToPath(new URL("./src/lib/rehype-lazy-images.mjs", import.meta.url)),
    ],
  },
});

export default withMDX(nextConfig);
