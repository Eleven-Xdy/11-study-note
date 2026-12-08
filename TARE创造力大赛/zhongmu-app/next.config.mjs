/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // ⚠️ output: "export" 和 API Routes 互斥。
  // 接真实 AI 时必须注释掉；静态导出部署时加回来。
  // output: "export",
  // trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
