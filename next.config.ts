import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.scdn.co",

        pathname: "/**",
      },
    ],
  },
  // Ensure all assets are properly included in the build
  assetPrefix: process.env.NODE_ENV === "production" ? undefined : undefined,
  trailingSlash: true,
  experimental: {
    agentUpgrade: "security",
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      "remark-frontmatter",
      ["remark-mdx-frontmatter", { name: "metadata" }],
    ],
  },
});

export default withMDX(nextConfig);
