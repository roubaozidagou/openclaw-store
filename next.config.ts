import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  /* config options here */
};

const sentryConfig = {
  silent: true,
  hideSourceMaps: true,
};

const isSentryEnabled = !!process.env.NEXT_PUBLIC_SENTRY_DSN;

const finalConfig = isSentryEnabled
  ? withSentryConfig(nextConfig, sentryConfig)
  : nextConfig;

export default finalConfig;
