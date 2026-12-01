import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos are resized by scripts/prepare-photos.mjs. The built-in optimiser
  // can't read them once the family password is switched on.
  images: { unoptimized: true },
  // Keep Elliana's site out of search engines.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
