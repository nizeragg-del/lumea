import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@shopify/ui", "@shopify/editor-core"],
  output: "standalone",
};

export default nextConfig;
