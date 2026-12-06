"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

import { LandingSprite } from "@/components/landing/LandingSprite";
import { LiveDemo } from "@/components/landing/LiveDemo";
import { CONTACTS, copyText } from "@/lib/contact-info";

/**
 * 史脉 HistoLink · 官网首页（Landing Page，V1.0.8.2）。
 *
 * 由静态设计稿 `showcase.html` 1:1 移植为 React 页面：
 * - 首屏大标题 / 数据看板 / 三大功能图文 / 伪对话动画 / 本地启动指南 / 联系作者 / 页脚；
 * - 首屏 CTA：「立即进入工作台」→ `/console` 工作台，「GitHub 源码」→ 仓库；
 * - 顶部导航仅服务官网（项目介绍 / 本地启动 / 关于作者），应用页面统一「← 返回工作台」；
 * - 所有动画逻辑（打字机、数字滚动、滚动入场、副驾驶图谱）走 `useEffect`，
 *   并在 `prefers-reduced-motion` 下降级；
 * - 抖音 / 邮箱点击复制、截图点击查看大图、移动端折叠菜单等交互均保留。
 *
 * 页面定位：只做产品展示与卖点（Landing Page），不直接放应用模块入口；
 * 完整工作台见 `/console`（三卡片入口），应用页面为 `/ask`、`/timeline`、`/graph`。
 *
 * 样式集中在 `app/landing.css`（选择器全部收在 `.landing-root` 下，不影响工作台页面）。
 */

/**
 * 健康检查默认走**同源** `/api`（由 `next.config.ts` 的 rewrites 代理到 FastAPI）。
 * 这样局域网 IP、UUMit 隧道等非 localhost 访问时，健康角标依然可用，
 * 也不会被浏览器的 Mixed Content / 跨域策略拦掉。
 * 如确实需要直连后端，构建时设置 `NEXT_PUBLIC_API_BASE=http://<host>:8000`。
 */
const API_BASE = (process.env.NEXT_PUBLIC_API_BASE ?? "").replace(/\/$/, "");

const VERSION = "1.0.8.2";
const GITHUB_URL = "https://github.com/WildDogUnderTree/histolink";

/** 官网导航（锚点）：项目介绍 / 本地启动 / 关于作者。 */
const NAV_LINKS = [
  { href: "#features", label: "项目介绍" },
  { href: "#start", label: "本地启动" },
  { href: "#contact", label: "关于作者" },
] as const;

/** 三步本地启动命令（复制 & 提示文案与原静态稿一致）。 */
const QUICK_START_STEPS = [
  {
    id: "clone",
    no: "1",
    title: "克隆代码",
    desc: "把整个仓库拉到本地。",
    command: "git clone https://github.com/WildDogUnderTree/histolink.git",
    toast: "仓库地址已复制",
  },
  {
    id: "frontend",
    no: "2",
    title: "启动前端",
    desc: "安装依赖并运行 Next.js 开发服务器（端口 3000）。",
    command: "cd frontend && pnpm install && pnpm dev",
    toast: "前端启动命令已复制",
  },
  {
    id: "backend",
    no: "3",
    title: "启动后端",
    desc: "运行 FastAPI 服务（端口 8000），与前端联通。",
    command: String.raw`cd backend && .\.venv\Scripts\python -m uvicorn main:app --reload --port 8000`,
    toast: "后端启动命令已复制",
  },
] as const;

const DOUYIN = CONTACTS.find((entry) => entry.id === "douyin") ?? {
  id: "douyin",
  label: "抖音",
  value: "树下飞野狗",
};
const EMAIL = CONTACTS.find((entry) => entry.id === "email") ?? {
  id: "email",
  label: "邮箱",
  value: "2399324139@qq.com",
};

type HealthState = "checking" | "connected" | "disconnected";

interface LightboxImage {
  src: string;
  alt: string;
}

function classNames(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

/**
 * 功能截图窗口：图片加载失败时退化为虚线占位框（与静态稿一致），
 * 加载成功后隐藏占位、点击可打开大图。
 */
function WindowShot({
  src,
  alt,
  width,
  height,
  placeholder,
  onZoom,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  placeholder: string;
  onZoom: (image: LightboxImage) => void;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");

  return (
    <div className={classNames("window__body", status === "loaded" && "has-shot")}>
      {status !== "error" && (
        <img
          src={src}
          width={width}
          height={height}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          onClick={(event) => onZoom({ src: event.currentTarget.src, alt })}
        />
      )}
      <div className="shot-empty" aria-hidden="true">
        <span className="shot-empty__icon">
          <svg viewBox="0 0 24 24">
            <use href="#icon-image" />
          </svg>
        </span>
        <strong>{placeholder}</strong>
        <span>{src}</span>
      </div>
    </div>
  );
}

/** 首屏数字：进入视口后从 0 滚动到目标值（reduced-motion 下直接展示终值）。 */
function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const format = (value: number) => value.toLocaleString("en-US") + suffix;
  const numberRef = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(() => format(target));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = numberRef.current;
    if (!element || !("IntersectionObserver" in window)) return;

    let frame = 0;
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((entry) => entry.isIntersecting)) return;
        started = true;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / 1200);
          const eased = 1 - Math.pow(1 - progress, 3);
          setText(format(Math.round(target * eased)));
          if (progress < 1) frame = window.requestAnimationFrame(tick);
        };
        frame = window.requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
    // format 由 target / suffix 决定，无需单独列入依赖。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, suffix]);

  return (
    <span className="stat__num" ref={numberRef}>
      {text}
    </span>
  );
}

/**
 * 展示型标签按钮（V1.0.8.2 交互细节）：
 * - 按住鼠标左右拖动 → 平滑放大（1.0 → 1.22），松开回弹；触摸端同样支持；
 * - 纯展示交互，**不跳转**（`type="button"` 且无 onClick 导航）；
 * - `user-select: none`，鼠标划过 / 拖拽都不会误选中文字，避免「复制」感。
 */
function ZoomableChip({ label }: { label: string }) {
  const chipRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef<{ startX: number } | null>(null);

  const setScale = (scale: number) => {
    chipRef.current?.style.setProperty("--chip-scale", String(scale));
  };

  const finishDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    chipRef.current?.classList.remove("is-dragging");
    setScale(1);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = { startX: event.clientX };
    chipRef.current?.classList.add("is-dragging");
    chipRef.current?.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const distance = Math.abs(event.clientX - drag.startX);
    setScale(1 + Math.min(distance / 220, 0.22));
  };

  return (
    <button
      ref={chipRef}
      type="button"
      className="tag tag--zoom"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag}
      aria-label={`${label}（按住左右拖动可放大，不跳转）`}
      title="按住左右拖动可放大（不跳转）"
    >
      {label}
    </button>
  );
}

export default function HomePage() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const toastTimerRef = useRef(0);
  const copiedTimerRef = useRef(0);
  const lastFocusedRef = useRef<Element | null>(null);

  const [navScrolled, setNavScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [health, setHealth] = useState<HealthState>("checking");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  const [year, setYear] = useState(2026);

  const statusText =
    health === "checking" ? "检测中…" : health === "connected" ? "后端已连接" : "后端未连接";
  const statusTitle =
    health === "disconnected"
      ? "Agent 服务暂未连接；时间轴与人物图谱仍可正常浏览。"
      : undefined;

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const handleCopy = useCallback(
    async (key: string, value: string, message: string) => {
      const copied = await copyText(value);
      showToast(copied ? message : "复制失败，请手动选择文本复制");
      if (!copied) return;
      setCopiedKey(key);
      window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1600);
    },
    [showToast],
  );

  const openLightbox = useCallback((image: LightboxImage) => {
    lastFocusedRef.current = document.activeElement;
    setLightbox(image);
  }, []);

  const closeLightbox = useCallback(() => setLightbox(null), []);

  // 滚动入场：给标记了 .reveal 的区块加 is-in；同时给 <html> 挂上官网命名空间类。
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const html = document.documentElement;
    html.classList.add("landing-html", "landing-js");

    const items = Array.from(root.querySelectorAll<HTMLElement>(".reveal"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let observer: IntersectionObserver | null = null;

    if (reduced || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-in"));
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            observer?.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
      );
      items.forEach((item) => observer?.observe(item));
    }

    // 任何脚本异常都撤销「滚动入场」的隐藏状态，保证内容永远可见。
    const handleError = () => html.classList.remove("landing-js");
    window.addEventListener("error", handleError);

    return () => {
      observer?.disconnect();
      window.removeEventListener("error", handleError);
      html.classList.remove("landing-html", "landing-js");
    };
  }, []);

  // 顶部导航滚动状态。
  useEffect(() => {
    const syncScrolled = () => setNavScrolled(window.scrollY > 8);
    syncScrolled();
    window.addEventListener("scroll", syncScrolled, { passive: true });
    return () => window.removeEventListener("scroll", syncScrolled);
  }, []);

  // 移动端导航菜单：Esc / 点击外部 / 视口变宽时收起。
  useEffect(() => {
    if (!navOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    const handlePointerDown = (event: MouseEvent) => {
      const nav = navRef.current;
      if (nav && !nav.contains(event.target as Node)) setNavOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth > 860) setNavOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("click", handlePointerDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("click", handlePointerDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [navOpen]);

  // 后端健康状态（状态胶囊）：保留旧首页「后端已连接」能力。
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/api/health`, { signal: controller.signal, cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: { ok?: boolean }) => setHealth(data.ok === true ? "connected" : "disconnected"))
      .catch((error: unknown) => {
        if ((error as Error).name !== "AbortError") setHealth("disconnected");
      });
    return () => controller.abort();
  }, []);

  // 页脚年份。
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  // 截图灯箱：锁滚动 + Esc 关闭 + 焦点归还。
  useEffect(() => {
    if (!lightbox) return;
    document.body.classList.add("landing-locked");
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.classList.remove("landing-locked");
      document.removeEventListener("keydown", handleKeyDown);
      const previous = lastFocusedRef.current;
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [lightbox, closeLightbox]);

  // 卸载时清理提示定时器。
  useEffect(
    () => () => {
      window.clearTimeout(toastTimerRef.current);
      window.clearTimeout(copiedTimerRef.current);
    },
    [],
  );

  return (
    <div className="landing-root" id="top" ref={rootRef}>
      <LandingSprite />
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>

      {/* ============================== 导航（仅官网） ============================== */}
      <header className={classNames("nav", navScrolled && "is-scrolled", navOpen && "is-open")} id="nav" ref={navRef}>
        <div className="nav__inner container">
          <a className="brand" href="#top" aria-label="史脉 HistoLink 首页">
            <svg className="brand__mark" viewBox="0 0 135 108" aria-hidden="true" focusable="false">
              <use href="#logo-shimai" />
            </svg>
            <span className="brand__text">
              <strong>史脉</strong>
              <small>HISTOLINK</small>
            </span>
          </a>
          <nav className="nav__links" id="nav-menu" aria-label="主导航">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setNavOpen(false)}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="nav__actions">
            <span className="nav__version">v{VERSION}</span>
            <a
              className="nav__github"
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="前往 GitHub 查看源码"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <use href="#icon-github" />
              </svg>
              <span>GitHub</span>
            </a>
            <button
              className="nav__toggle"
              type="button"
              aria-expanded={navOpen}
              aria-controls="nav-menu"
              aria-label={navOpen ? "收起导航菜单" : "展开导航菜单"}
              onClick={() => setNavOpen((current) => !current)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        {/* ============================ 首屏 ============================ */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__wash hero__wash--center" aria-hidden="true" />
          <div className="hero__wash hero__wash--left" aria-hidden="true" />
          <div className="hero__wash hero__wash--right" aria-hidden="true" />
          <span className="hero__watermark" aria-hidden="true">
            史
          </span>

          <div className="hero__inner">
            {/*
              V1.0.8.2 最终精修：首屏只保留一个状态指示——后端连通状态。
              原「开源 · 本地优先 · 双 RAG 架构」标签与「本地启动指南」快捷入口与此处状态争夺
              视觉焦点，已移除；产品定位交给下方副标题与功能区块表达。
            */}
            <p
              className={classNames("hero__status", `hero__status--${health}`)}
              role="status"
              aria-live="polite"
              title={statusTitle}
            >
              <i aria-hidden="true" />
              {statusText}
            </p>
            <h1 id="hero-title">
              <span className="hero__line">史脉 · 让每一次好奇</span>
              <span className="hero__line hero__line--accent">都有出处</span>
            </h1>
            <p className="hero__sub">
              一个基于双 RAG 架构与本地大模型的中国历史探索 Agent。把时间轴、人物关系图与史料检索，收进同一场对话。
            </p>

            <div className="hero__cta">
              {/* 纯文字 CTA：去掉箭头装饰，点击使用 router.push 跳转工作台。 */}
              <button type="button" className="btn btn--primary" onClick={() => router.push("/console")}>
                <span>立即进入工作台</span>
              </button>
              <a className="btn btn--ghost" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <use href="#icon-github" />
                </svg>
                <span>GitHub 源码</span>
              </a>
            </div>

            <div className="stats" aria-label="项目数据">
              <div className="stat">
                <CountUp target={862} />
                <p className="stat__label">精选历史事件</p>
              </div>
              <div className="stat">
                <CountUp target={1217} />
                <p className="stat__label">历史人物节点</p>
              </div>
              <div className="stat">
                <CountUp target={28} />
                <p className="stat__label">朝代关系图谱</p>
              </div>
              <div className="stat">
                <CountUp target={610} suffix="+" />
                <p className="stat__label">自动化测试</p>
              </div>
            </div>
          </div>

          <svg className="waves" viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path
              className="wave--1"
              d="M0 150 C 170 112, 330 196, 520 166 S 900 104, 1120 148 S 1360 188, 1440 154"
            />
            <path
              className="wave--2"
              d="M0 176 C 190 142, 350 214, 540 186 S 920 132, 1140 172 S 1370 210, 1440 180"
            />
            <path
              className="wave--3"
              d="M0 202 C 210 172, 380 236, 570 210 S 940 160, 1160 196 S 1380 230, 1440 206"
            />
          </svg>
        </section>

        {/* ========================== 详细功能 ========================== */}
        <section className="section" id="features" aria-labelledby="features-title">
          <div className="container">
            <div className="section-head reveal">
              <p className="eyebrow">功能 · Features</p>
              <h2 id="features-title">
                把五千年历史，
                <br />
                摊开在眼前
              </h2>
              <p>
                三个模块，一条从「看见」到「理解」的路径：先沿时间轴俯瞰兴衰，再沿人物关系网深入时代，最后让双人格 Agent 把答案落回史料。
              </p>
            </div>

            <div className="features">
              {/* 01 · 时间轴 */}
              <article className="feature reveal">
                <div className="feature__copy">
                  <p className="feature__index">
                    <span>01</span>时间轴 · Timeline
                  </p>
                  <h3 className="feature__title">夏商周到明清，一条轴看尽兴衰</h3>
                  <p className="feature__text">
                    覆盖约公元前 2070 年至 1912 年，862 条精选事件沿年份自动铺陈。五千年宏观脉络与某一年的微观细节，在同一条轴上自由切换。
                  </p>
                  <ul className="feature__list">
                    <li>
                      <strong>简阅 / 细览双模式</strong>：178 条断代大势与全量事件，随时切换颗粒度。
                    </li>
                    <li>
                      <strong>事件自动错层</strong>：按年份上下错落，密集朝代收缩为圆点，不拥挤也不丢失。
                    </li>
                    <li>
                      <strong>深链接直达</strong>：一个链接即可回到某个朝代、某一年、某一事。
                    </li>
                  </ul>
                  <div className="feature__tags">
                    <ZoomableChip label="862 条事件" />
                    <ZoomableChip label="23 个朝代" />
                    <ZoomableChip label="简阅 / 细览" />
                  </div>
                </div>
                <div className="feature__media">
                  <figure className="window">
                    <div className="window__bar" aria-hidden="true">
                      <span className="window__dots">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="window__url">localhost:3000/timeline</span>
                      <span className="window__spacer" />
                    </div>
                    <WindowShot
                      src="/images/timeline-demo.png"
                      alt="史脉时间轴界面截图：左侧是史令的历史对话，右侧史引副驾驶展示唐代时间轴"
                      width={1414}
                      height={867}
                      placeholder="[ 时间轴界面截图 ]"
                      onZoom={openLightbox}
                    />
                  </figure>
                </div>
              </article>

              {/* 02 · 人物关系图 */}
              <article className="feature feature--flip reveal">
                <div className="feature__copy">
                  <p className="feature__index">
                    <span>02</span>人物图谱 · Graph
                  </p>
                  <h3 className="feature__title">一张会呼吸的历史人物关系网</h3>
                  <p className="feature__text">
                    基于 D3.js 力导向图，把 1,217 位历史人物与上万条关系铺展成一张可拖拽、可深挖的网络。点击一个名字，看清他与整个时代的牵连。
                  </p>
                  <ul className="feature__list">
                    <li>
                      <strong>以人物为线索</strong>：长按换中心、拖拽调整布局，顺着人脉重新组织历史。
                    </li>
                    <li>
                      <strong>关系 + 共同事件</strong>：两人之间的恩怨与交集，一屏读完。
                    </li>
                    <li>
                      <strong>准确的检索</strong>：本名、庙号、别名皆可搜索，28 张朝代图谱随选随看。
                    </li>
                  </ul>
                  <div className="feature__tags">
                    <ZoomableChip label="D3.js 力导向" />
                    <ZoomableChip label="1,217 人物" />
                    <ZoomableChip label="5,112 条边" />
                  </div>
                </div>
                <div className="feature__media">
                  <figure className="window">
                    <div className="window__bar" aria-hidden="true">
                      <span className="window__dots">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="window__url">localhost:3000/graph</span>
                      <span className="window__spacer" />
                    </div>
                    <WindowShot
                      src="/images/graph-demo.png"
                      alt="史脉人物关系图界面截图：D3.js 力导向图展示李世民与李渊、李建成等人的关系"
                      width={1414}
                      height={867}
                      placeholder="[ 人物关系图界面截图 ]"
                      onZoom={openLightbox}
                    />
                  </figure>
                </div>
              </article>

              {/* 03 · 史令 × 史引 */}
              <article className="feature reveal">
                <div className="feature__copy">
                  <p className="feature__index">
                    <span>03</span>双人格 · Agent
                  </p>
                  <h3 className="feature__title">史令负责作答，史引负责推演</h3>
                  <p className="feature__text">
                    提出一个问题，史令检索史料、给出有出处的回答；史引同步把答案落到时间轴与人物图谱上。双人格分工，让答案不止于文字。
                  </p>
                  <ul className="feature__list">
                    <li>
                      <strong>双数据源 RAG</strong>：历史问题必须同时命中时间轴与人物关系图，双源覆盖由服务端校验。
                    </li>
                    <li>
                      <strong>证据校验 + 事实核查</strong>：拒绝伪造引用，不合格即降级改写，尽量不出现幻觉。
                    </li>
                    <li>
                      <strong>本地模型</strong>：XiaoHong-v1 跑在本机，问答数据不出本机，隐私由你自己保管。
                    </li>
                  </ul>
                  <div className="feature__tags">
                    <ZoomableChip label="双 RAG" />
                    <ZoomableChip label="防幻觉" />
                    <ZoomableChip label="本地模型" />
                  </div>
                </div>
                <div className="feature__media">
                  <figure className="window">
                    <div className="window__bar" aria-hidden="true">
                      <span className="window__dots">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="window__url">localhost:3000/ask</span>
                      <span className="window__spacer" />
                    </div>
                    <WindowShot
                      src="/images/chat-demo.png"
                      alt="史脉问答界面截图：史令逐字作答，并给出可核验的史料依据"
                      width={1574}
                      height={907}
                      placeholder="[ 问答界面截图 ]"
                      onZoom={openLightbox}
                    />
                  </figure>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ========================== 伪对话演示 ========================== */}
        <LiveDemo />

        {/* ========================== 本地启动 ========================== */}
        <section className="section" id="start" aria-labelledby="start-title">
          <div className="container">
            <div className="section-head reveal">
              <p className="eyebrow">开始 · Get Started</p>
              <h2 id="start-title">在自己电脑上，运行史脉</h2>
              <p>三步克隆到本地。完整的问答、图谱与私有向量库都运行在你自己的机器上，数据不出本机。</p>
            </div>

            <div className="start__grid reveal">
              <div className="terminal">
                <div className="terminal__bar">
                  <span className="traffic" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="terminal__title">histolink — quick start</span>
                  <span className="terminal__badge">3 steps</span>
                </div>
                <ol className="steps">
                  {QUICK_START_STEPS.map((step) => (
                    <li className="step" key={step.id}>
                      <div className="step__head">
                        <span className="step__no" aria-hidden="true">
                          {step.no}
                        </span>
                        <div>
                          <h3 className="step__title">{step.title}</h3>
                          <p className="step__desc">{step.desc}</p>
                        </div>
                      </div>
                      <div className="code-block">
                        <code>
                          <span className="prompt">$</span>
                          {step.command}
                        </code>
                        <button
                          type="button"
                          className={classNames("copy-btn", copiedKey === step.id && "is-copied")}
                          onClick={() => void handleCopy(step.id, step.command, step.toast)}
                        >
                          {copiedKey === step.id ? "已复制" : "复制"}
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="terminal__note">
                  # 首次运行需先在 backend 创建 .venv 并安装依赖；本地模型与 API Key 的配置见 <b>README · 快速开始</b>。
                </p>
              </div>

              <aside className="start__aside">
                <div className="aside-card">
                  <h3>开始之前</h3>
                  <ul className="req-list">
                    <li>
                      <b>Node.js</b>
                      <span>≥ 20.9</span>
                    </li>
                    <li>
                      <b>pnpm</b>
                      <span>前端包管理</span>
                    </li>
                    <li>
                      <b>Python</b>
                      <span>≥ 3.11</span>
                    </li>
                    <li>
                      <b>Ollama · XiaoHong-v1</b>
                      <span>可选 · 本地模型</span>
                    </li>
                  </ul>
                </div>
                <div className="aside-card aside-card--privacy">
                  <h3>
                    <span className="aside-card__icon">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <use href="#icon-lock" />
                      </svg>
                    </span>
                    数据留在本机
                  </h3>
                  <p>
                    由于使用了本地大模型（XiaoHong-v1）与私有向量库，为保障数据隐私，本演示页仅为静态展示，完整交互请克隆至本地体验。
                  </p>
                </div>
                <div className="aside-card">
                  <h3>
                    <span className="aside-card__icon">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <use href="#icon-terminal" />
                      </svg>
                    </span>
                    一键启动 · Windows
                  </h3>
                  <p>
                    也可以直接双击 <code>启动史脉.cmd</code>，自动完成环境检查、前后端启动与健康检查。
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* ========================== 联系作者 ========================== */}
        <section className="section contact" id="contact" aria-labelledby="contact-title">
          <div className="container">
            <div className="section-head reveal">
              <p className="eyebrow">联系 · Contact</p>
              <h2 id="contact-title">关于作者</h2>
              <p>项目由一个人维护，也欢迎更多同好参与。有任何想法，随时来找我。</p>
            </div>

            <div className="contact__card reveal">
              <div className="contact__head">
                <span className="author-avatar" aria-hidden="true">
                  <svg viewBox="0 0 135 108">
                    <use href="#logo-shimai" />
                  </svg>
                </span>
                <div className="author-meta">
                  <h3 className="author-name">
                    树下飞野狗 <small>WildDogUnderTree</small>
                  </h3>
                  <p className="author-role">史脉 HistoLink 作者 · 独立开发者</p>
                </div>
              </div>

              <p className="author-quote">如果你对历史 AI 感兴趣，或者有好的建议，欢迎随时联系我。</p>

              <div className="contact__grid">
                <button
                  type="button"
                  className="contact-item"
                  onClick={() => void handleCopy(DOUYIN.id, DOUYIN.value, `抖音号已复制：${DOUYIN.value}`)}
                >
                  <span className="contact-item__icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <use href="#icon-douyin" />
                    </svg>
                  </span>
                  <span className="contact-item__label">抖音</span>
                  <span className="contact-item__value">{DOUYIN.value}</span>
                  <span className="contact-item__hint">
                    点击复制
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <use href="#icon-copy" />
                    </svg>
                  </span>
                </button>
                <a className="contact-item" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                  <span className="contact-item__icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <use href="#icon-github" />
                    </svg>
                  </span>
                  <span className="contact-item__label">GitHub</span>
                  <span className="contact-item__value">WildDogUnderTree</span>
                  <span className="contact-item__hint">
                    点击跳转
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <use href="#icon-arrow" />
                    </svg>
                  </span>
                </a>
                <button
                  type="button"
                  className="contact-item"
                  onClick={() => void handleCopy(EMAIL.id, EMAIL.value, `邮箱已复制：${EMAIL.value}`)}
                >
                  <span className="contact-item__icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <use href="#icon-mail" />
                    </svg>
                  </span>
                  <span className="contact-item__label">邮箱</span>
                  <span className="contact-item__value">{EMAIL.value}</span>
                  <span className="contact-item__hint">
                    点击复制
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <use href="#icon-copy" />
                    </svg>
                  </span>
                </button>
              </div>

              <p className="contact__foot">开源项目 · 代码 MIT，数据 CC BY-NC-SA 4.0 · 联系方式仅用于交流，不做任何商业收集。</p>
            </div>
          </div>
        </section>
      </main>

      {/* ============================== 页脚 ============================== */}
      <footer className="footer">
        <div className="container">
          <div className="stack">
            <span className="stack__label">BUILT WITH</span>
            <div className="stack__list">
              <span className="tech">
                <svg className="tech__logo" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="#tech-next" />
                </svg>
                Next.js
              </span>
              <span className="tech">
                <svg className="tech__logo" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="#tech-fastapi" />
                </svg>
                FastAPI
              </span>
              <span className="tech">
                <svg className="tech__logo" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="#tech-chroma" />
                </svg>
                ChromaDB
              </span>
              <span className="tech">
                <svg className="tech__logo" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="#tech-xiaohong" />
                </svg>
                XiaoHong-v1
              </span>
            </div>
          </div>

          <div className="footer__rule" />

          <div className="footer__bottom">
            <div className="footer__brand">
              <svg viewBox="0 0 135 108" aria-hidden="true">
                <use href="#logo-shimai" />
              </svg>
              <p>史脉 HistoLink · 个人开源项目，非商业用途。</p>
            </div>
            <div className="footer__legal">
              <span>代码 MIT</span>
              <span className="footer__dot" aria-hidden="true" />
              <span>数据 CC BY-NC-SA 4.0</span>
              <span className="footer__dot" aria-hidden="true" />
              <span>V{VERSION}</span>
              <span className="footer__dot" aria-hidden="true" />
              <span>© {year}</span>
              <a className="to-top" href="#top">
                回到顶部
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <use href="#icon-arrow-up" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* ============================ 浮层 ============================ */}
      <div className={classNames("toast", toast && "is-show")} role="status" aria-live="polite">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <use href="#icon-check" />
        </svg>
        <span>{toast ?? ""}</span>
      </div>

      {lightbox && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="查看界面截图"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <button
            className="lightbox__close"
            type="button"
            aria-label="关闭截图预览"
            ref={closeButtonRef}
            onClick={closeLightbox}
          >
            ×
          </button>
          <img src={lightbox.src} alt={lightbox.alt} />
        </div>
      )}
    </div>
  );
}