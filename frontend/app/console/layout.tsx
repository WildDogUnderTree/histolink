import type { Metadata } from "next";

/** `/console` 的浏览器标题：工作台入口（官网 `/` 只做产品展示）。 */
export const metadata: Metadata = {
  title: "工作台 · 史脉 HistoLink",
  description: "史脉工作台：从这里进入聊天问答、全朝代时间轴与人物关系图。",
};

export default function ConsoleLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}