import withPWA from "@ducanh2912/next-pwa";

const nextConfig = withPWA({
  dest: "public",
  register: true,
  disable: process.env.NODE_ENV === "development",
})({
  turbopack: {}, // 加這行
  // 新版部署後，舊分頁切換頁面時會偵測到版本不同並自動整頁重新載入（避免按鈕卡住）
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID,
  experimental: {
    // 30 秒內切回看過的頁面直接用手機上的暫存，不再等伺服器；新增/修改資料時會自動更新
    staleTimes: { dynamic: 30 },
  },
  // 你原本的其他設定
});

export default nextConfig;