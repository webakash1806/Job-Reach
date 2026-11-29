import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const RSC = "next/dist/server/route-modules/app-page/vendored/rsc";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image
  output: "standalone",
  serverExternalPackages: ["mongoose", "mongodb", "nodemailer", "imapflow", "mailparser"],
  webpack(config) {
    // Next points React imports at its own bundled React only for .js/.ts(x) files, so compiled .mdx would load
    // node_modules/react and crash ("recentlyCreatedOwnerStacks"). Posts render only as Server Components:
    // give .mdx the same server JSX runtime.
    config.module.rules.push({
      test: /\.mdx$/,
      resolve: {
        alias: {
          "react/jsx-runtime$": require.resolve(`${RSC}/react-jsx-runtime`),
          "react/jsx-dev-runtime$": require.resolve(`${RSC}/react-jsx-dev-runtime`),
        },
      },
    });
    return config;
  },
};

// Blog posts are .mdx files in src/content/blog, imported by app/blog/[slug].
export default createMDX()(nextConfig);
