import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  // 정적 export 시 이미지 최적화 비활성화 필요
  images: { unoptimized: true },
  // trailing slash로 Firebase Hosting 경로 호환
  trailingSlash: true,
  // 개발 모드 floating indicator 끄기
  devIndicators: false,
};

export default nextConfig;
