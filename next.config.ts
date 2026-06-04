import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// GitHub Pages にデプロイする際は、リポジトリ名に合わせて変更してください。
// 例：https://<user>.github.io/narabekae-demo/ で公開する場合は "/narabekae-demo"
const REPO_NAME = "/narabekae-demo";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? REPO_NAME : "",
  assetPrefix: isProd ? REPO_NAME : "",
  images: { unoptimized: true },
};

export default nextConfig;
