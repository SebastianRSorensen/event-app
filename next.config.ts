import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "@prisma/adapter-pg"],
  // TODO: Remove allowedDevOrigins when in production, this is for dev
  allowedDevOrigins: ["zpz87vdn-3000.euw.devtunnels.ms", "*.euw.devtunnels.ms"],
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "zpz87vdn-3000.euw.devtunnels.ms"],
    },
  },
};

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

export default withNextIntl(nextConfig);
