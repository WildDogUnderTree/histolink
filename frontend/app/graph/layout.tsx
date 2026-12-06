import type { Metadata } from "next";

/** `/graph` 的浏览器标题：工作台页面不沿用官网首页主标语。 */
export const metadata: Metadata = {
  title: "人物图谱 · 史脉 HistoLink",
  description: "史脉人物关系图：D3.js 力导向网络，1,217 位历史人物、28 张朝代图谱，可拖拽、可深挖。",
};

export default function GraphLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}