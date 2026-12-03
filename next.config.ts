import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["lucide-react"],
    /**
     * The console uploads images through a Server Action. The default body
     * limit is 1 MB, which rejects a camera photo before it is ever resized.
     * 8 MB covers the browser's downscaled output with headroom, while the
     * action itself still enforces its own per-file ceiling.
     */
    serverActions: {
      bodySizeLimit: "8mb",
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
