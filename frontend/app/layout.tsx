import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./landing.css";

import { SealDock } from "@/components/SealDock";
import { AgentDrawer } from "@/components/agent/AgentDrawer";
import { AgentProvider } from "@/contexts/AgentContext";

/**
 * 全站 metadata（V1.0.8.2 最终合并）。
 *
 * 浏览器标签标题收敛为品牌名「史脉 HistoLink」（V1.0.8.2 官网重构后的正式站名）。
 * favicon / iOS 主屏图标走 App Router 的文件约定自动注入，无需在 metadata.icons
 * 里重复声明：
 * - `app/favicon.ico`：多尺寸（16/24/32/48/64）深红印章图标，浏览器标签页；
 * - `app/icon.png`：192×192 PNG，PWA / Android；
 * - `app/apple-icon.png`：180×180 全出血 PNG，iOS 主屏（系统自动裁圆角）。
 */
export const metadata: Metadata = {
  title: "史脉 HistoLink",
  description:
    "史脉 HistoLink V1.0.8.2：一个基于双 RAG 架构与本地大模型的中国历史探索 Agent。全朝代时间轴、D3 人物关系图谱，以及史令 × 史引双人格问答。",
};

/**
 * 移动端视口（V1.0.8.1 移动端适配补丁）。
 *
 * - `width=device-width / initial-scale=1`：手机按物理宽度渲染，媒体查询（≤768px）生效；
 * - `interactiveWidget: "resizes-content"`：安卓 / Chrome 弹出软键盘时收缩布局视口，
 *   底部输入区（100dvh App Shell）随之上移，不会被键盘遮住；
 * - `viewportFit: "cover"`：让 `env(safe-area-inset-*)` 在刘海屏 / 全面屏上生效，
 *   输入区与悬浮印章自动避让系统手势条。
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <AgentProvider>
          {children}
          <AgentDrawer />
          {/* V1.0.8：左下角固定「史」字印章 + 点赞组合（全站可见）。 */}
          <SealDock />
        </AgentProvider>
      </body>
    </html>
  );
}