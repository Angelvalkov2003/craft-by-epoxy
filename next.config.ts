import type { NextConfig } from "next";

const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const local = !process.env.VERCEL && process.env.LOCAL_BACKEND_URL;

const nextConfig: NextConfig = {
  experimental: { viewTransition: true, serverActions: { bodySizeLimit: "4mb" } },
  images: {
    qualities: [75, 85],
    minimumCacheTTL: 2678400, // 31 дни: адресът на качена снимка се сменя, когато се смени снимката
    remotePatterns: [
      ...(cloud ? [{ protocol: "https" as const, hostname: "res.cloudinary.com", pathname: `/${cloud}/**` }] : []),
      ...(local ? [{ protocol: "http" as const, hostname: "localhost", port: "54330", pathname: "/uploads/**" }] : []),
    ],
    ...(local ? { dangerouslyAllowLocalIP: true } : {}),
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/order/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
