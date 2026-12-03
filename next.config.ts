import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Demos privados para prospectos: no indexar (complementa el meta robots de cada página).
  async headers() {
    return [
      {
        source: "/demo/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // Portal demo para incrustar en Infor Mingle: tampoco se indexa.
        source: "/PASIntegrations",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
