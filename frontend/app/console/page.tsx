"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import styles from "./console.module.css";

/**
 * 史脉 HistoLink · 工作台（`/console`，V1.0.8.2 路由分层调整）。
 *
 * 官网首页（`/`）只负责产品展示，本页承接原「三卡片入口」：
 * 「聊天问答 / 时间轴 / 人物关系图」，点击卡片进入对应应用页面。
 * 左上角「← 查看官网」可回到 `/`；应用页面顶部「← 返回工作台」也统一回到本页。
 */

/**
 * 健康检查默认走**同源** `/api`（由 `next.config.ts` 的 rewrites 代理到 FastAPI）。
 * 这样局域网 IP、UUMit 隧道等非 localhost 访问时，健康角标依然可用，
 * 也不会被浏览器的 Mixed Content / 跨域策略拦掉。
 * 如确实需要直连后端，构建时设置 `NEXT_PUBLIC_API_BASE=http://<host>:8000`。
 */
const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? "").replace(/\/$/, "");

const VERSION = "1.0.8.2";

type HealthState = "checking" | "connected" | "disconnected";

export default function ConsolePage() {
  const [health, setHealth] = useState<HealthState>("checking");

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE}/api/health`, { signal: controller.signal, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { ok?: boolean }) => {
        setHealth(data.ok === true ? "connected" : "disconnected");
      })
      .catch((error: unknown) => {
        if ((error as Error).name !== "AbortError") setHealth("disconnected");
      });

    return () => controller.abort();
  }, []);

  const statusText =
    health === "checking" ? "检测中…" : health === "connected" ? "后端已连接" : "后端未连接";

  return (
    <main className={styles.root}>
      {/* 左上角：回到官网首页 */}
      <Link className={styles.siteLink} href="/" aria-label="返回史脉官网首页">
        <span aria-hidden="true">←</span>
        查看官网
      </Link>

      {/* 右上角：后端连通状态 */}
      <div
        className={`${styles.status} ${
          health === "connected"
            ? styles.statusConnected
            : health === "disconnected"
              ? styles.statusDisconnected
              : ""
        }`}
        role="status"
        aria-live="polite"
        title={
          health === "disconnected"
            ? "Agent 服务暂未连接；时间轴与人物关系图仍可正常浏览。"
            : undefined
        }
      >
        <span className={styles.dot} aria-hidden="true" />
        {statusText}
      </div>

      <header className={styles.hero}>
        <p className={styles.eyebrow}>史脉 HistoLink · 工作台</p>
        <h1>从一个入口开始</h1>
        <p className={styles.subtitle}>
          时间轴覆盖夏—清（约前 2070—1912，含新莽、三国两晋十六国、五代辽宋夏金）；人物关系图已覆盖先秦、秦汉、三国、魏晋南北朝、隋唐、宋辽金夏与元明清。
        </p>
        <p className={styles.version}>V{VERSION} · 三模块工作台</p>
      </header>

      <nav className={styles.entries} aria-label="模块入口">
        <Link href="/ask" className={`${styles.entry} ${styles.entryAgent}`}>
          <span className={styles.entryLabel}>聊天问答</span>
          <span className={styles.entryHint}>史令 × 史引 · 对话驱动历史探索</span>
        </Link>

        <Link href="/timeline" className={styles.entry}>
          <span className={styles.entryLabel}>时间轴</span>
          <span className={styles.entryHint}>夏—清 · 逐朝浏览大事记</span>
        </Link>

        <Link href="/graph" className={styles.entry}>
          <span className={styles.entryLabel}>人物关系图</span>
          <span className={styles.entryHint}>春秋至清 · 18 期 · 2D 力导向网络</span>
        </Link>
      </nav>

      <footer className={styles.footer}>史脉 HistoLink · V{VERSION} · 工作台</footer>
    </main>
  );
}