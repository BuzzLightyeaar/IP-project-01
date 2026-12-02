// Одоо байгаа next.config.* файлдаа rewrites хэсгийг нэмнэ.
// Ингэснээр браузер /api/... руу хандахад Next.js FastAPI руу дамжуулж,
// session cookie нь нэг origin дээр ажиллана (CORS-ийн асуудалгүй).
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.BACKEND_URL ?? "http://127.0.0.1:8000"}/:path*`,
      },
    ];
  },
};

export default nextConfig;
