import type { Metadata } from "next";

/** `/timeline` 的浏览器标题：工作台页面不沿用官网首页主标语。 */
export const metadata: Metadata = {
  title: "时间轴 · 史脉 HistoLink",
  description: "史脉时间轴：夏—清 862 条精选历史事件，简阅 / 细览双模式，支持朝代与年份深链接。",
};

export default function TimelineLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}