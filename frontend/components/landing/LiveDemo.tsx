"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * 官网首页「伪对话演示」区块（V1.0.8.2）。
 *
 * 由静态设计稿 `showcase.html` 的 `#live-demo` 移植而来，行为与原版一致：
 * - 进入视口后自动播放一次：用户提问打字 → 「史令正在检索史料」→ 史令回答逐字输出
 *   → 右侧「史引 · 副驾驶」人物关系图展开（边绘制 + 节点淡入）；
 * - 点击「重播演示」可反复播放；
 * - `prefers-reduced-motion` 下直接展示最终状态，不做打字 / 延时动画；
 * - 所有定时器在组件卸载或重播时清理，避免 setState-after-unmount。
 */

const QUESTION = "鸿门宴上项羽为什么不杀刘邦？";
const ANSWER = "据《史记》记载，项羽刚愎自用，轻视刘邦，故未杀。";

/** 史引副驾驶演示图：项羽居中，连接刘邦 / 范增 / 项伯 / 樊哙 / 项庄。 */
const EDGES = [
  { x1: 170, y1: 132, x2: 262, y2: 198, accent: false },
  { x1: 170, y1: 132, x2: 86, y2: 84, accent: false },
  { x1: 170, y1: 132, x2: 250, y2: 62, accent: false },
  { x1: 170, y1: 132, x2: 90, y2: 198, accent: false },
  { x1: 170, y1: 132, x2: 156, y2: 40, accent: false },
  { x1: 262, y1: 198, x2: 250, y2: 62, accent: true },
  { x1: 86, y1: 84, x2: 156, y2: 40, accent: true },
] as const;

const NODES = [
  { label: "项羽", cx: 170, cy: 132, r: 21, labelY: 132.5, center: true },
  { label: "刘邦", cx: 262, cy: 198, r: 15, labelY: 226, center: false },
  { label: "范增", cx: 86, cy: 84, r: 15, labelY: 58, center: false },
  { label: "项伯", cx: 250, cy: 62, r: 15, labelY: 36, center: false },
  { label: "樊哙", cx: 90, cy: 198, r: 15, labelY: 226, center: false },
  { label: "项庄", cx: 156, cy: 40, r: 15, labelY: 14, center: false },
] as const;

interface DemoState {
  userVisible: boolean;
  userTyping: boolean;
  userText: string;
  typingVisible: boolean;
  answerVisible: boolean;
  answerTyping: boolean;
  answerText: string;
  actionsVisible: boolean;
  copilotOpen: boolean;
}

const RESET_STATE: DemoState = {
  userVisible: false,
  userTyping: false,
  userText: "",
  typingVisible: false,
  answerVisible: false,
  answerTyping: false,
  answerText: "",
  actionsVisible: false,
  copilotOpen: false,
};

const FINISHED_STATE: DemoState = {
  userVisible: true,
  userTyping: false,
  userText: QUESTION,
  typingVisible: false,
  answerVisible: true,
  answerTyping: false,
  answerText: ANSWER,
  actionsVisible: true,
  copilotOpen: true,
};

function classNames(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function LiveDemo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [runId, setRunId] = useState(0);
  const [demo, setDemo] = useState<DemoState>(RESET_STATE);

  /** 首次进入视口后自动播放一次（重播只刷新 runId，不再重复注册观察器）。 */
  useEffect(() => {
    if (runId !== 0) return;
    const stage = stageRef.current;
    if (!stage) return;
    const start = () => setRunId(1);
    if (!("IntersectionObserver" in window)) {
      start();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        start();
      },
      { threshold: 0.25 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [runId]);

  /** 播放脚本：与静态稿 `initDemo()` 的节奏 / 文案逐字一致。 */
  useEffect(() => {
    if (runId === 0) return;
    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, ms));
      });

    const type = (text: string, apply: (value: string) => void, speed: number) =>
      new Promise<boolean>((resolve) => {
        let index = 0;
        apply("");
        const tick = () => {
          if (cancelled) {
            resolve(false);
            return;
          }
          index += 1;
          apply(text.slice(0, index));
          if (index >= text.length) {
            resolve(true);
            return;
          }
          timers.push(window.setTimeout(tick, speed + Math.random() * 18));
        };
        tick();
      });

    const run = async () => {
      setDemo(RESET_STATE);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDemo(FINISHED_STATE);
        return;
      }

      await wait(360);
      if (cancelled) return;

      setDemo((current) => ({ ...current, userVisible: true, userTyping: true }));
      if (!(await type(QUESTION, (value) => setDemo((current) => ({ ...current, userText: value })), 58))) {
        return;
      }
      setDemo((current) => ({ ...current, userTyping: false }));

      await wait(420);
      if (cancelled) return;
      setDemo((current) => ({ ...current, typingVisible: true }));

      await wait(900);
      if (cancelled) return;
      setDemo((current) => ({
        ...current,
        typingVisible: false,
        answerVisible: true,
        answerTyping: true,
      }));

      await wait(220);
      if (cancelled) return;
      setDemo((current) => ({ ...current, copilotOpen: true }));

      if (!(await type(ANSWER, (value) => setDemo((current) => ({ ...current, answerText: value })), 32))) {
        return;
      }
      setDemo((current) => ({ ...current, answerTyping: false, actionsVisible: true }));
    };

    void run();

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [runId]);

  return (
    <section className="demo" id="demo" aria-labelledby="demo-title">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">演示 · Live Demo</p>
          <h2 id="demo-title">一句话，调动两种智能</h2>
          <p>
            左侧史令给出有出处的回答，右侧史引同步展开图谱。下面是一段纯前端动画：进入视口后自动播放，也可以点击重播再看一遍。
          </p>
        </div>

        <div className="demo__stage reveal" id="live-demo" ref={stageRef}>
          <div className="demo__app">
            {/* 聊天窗口 */}
            <div className="chat">
              <div className="chat__bar">
                <span className="chat__brand">
                  <svg viewBox="0 0 135 108" aria-hidden="true">
                    <use href="#logo-shimai" />
                  </svg>
                  史脉 CONSOLE
                </span>
                <span className="chat__meta">
                  <i className="live-dot" aria-hidden="true" />
                  XiaoHong-v1 · 本地
                </span>
              </div>

              <div className="chat__body">
                <div className="msg msg--agent is-static">
                  <div className="msg__avatar" aria-hidden="true">
                    令
                  </div>
                  <div className="msg__main">
                    <div className="msg__meta">
                      史令 <span>日常问答</span>
                    </div>
                    <div className="msg__bubble msg__bubble--agent">
                      你好，我是史令。可以问我历史事件、人物或人物关系，我会优先检索史脉数据，并在回答里标注可核验的史料来源。
                    </div>
                  </div>
                </div>

                <div className={classNames("msg", "msg--user", demo.userVisible && "is-visible", demo.userTyping && "is-typing")}>
                  <div className="msg__meta">
                    你 <span>提问</span>
                  </div>
                  <div className="msg__bubble msg__bubble--user">
                    <span>{demo.userText}</span>
                  </div>
                </div>

                <div className="typing" hidden={!demo.typingVisible}>
                  <i />
                  <i />
                  <i />
                  <em>史令正在检索史料</em>
                </div>

                <div
                  className={classNames(
                    "msg",
                    "msg--agent",
                    demo.answerVisible && "is-visible",
                    demo.answerTyping && "is-typing",
                  )}
                >
                  <div className="msg__avatar" aria-hidden="true">
                    令
                  </div>
                  <div className="msg__main">
                    <div className="msg__meta">
                      史令 <span>日常问答</span>
                    </div>
                    <div className="msg__bubble msg__bubble--agent">
                      <span>{demo.answerText}</span>
                    </div>
                    <div className={classNames("msg__actions", demo.actionsVisible && "is-visible")}>
                      <span className="cite">依据《史记·项羽本纪》</span>
                      <span className="ui-chip">查看人物图谱</span>
                      <span className="ui-chip">查看时间轴</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="chat__composer" aria-hidden="true">
                <span className="composer__field">输入一个历史问题，例如「鸿门宴上项羽为什么不杀刘邦？」</span>
                <span className="composer__send">发送</span>
              </div>
            </div>

            {/* 史引副驾驶 */}
            <aside
              className={classNames("copilot", demo.copilotOpen && "is-open")}
              aria-label="史引副驾驶演示"
            >
              <div className="copilot__waiting" aria-hidden="true">
                <span className="copilot__waiting-mark">引</span>
                <span className="copilot__waiting-text">史引 · 等待一次提问</span>
              </div>
              <div className="copilot__bar">
                <span className="copilot__title">史引 · 副驾驶</span>
                <span className="copilot__tabs">
                  <span className="is-active">人物图谱</span>
                  <span>时间轴</span>
                </span>
              </div>
              <div className="copilot__body">
                <div className="copilot__canvas">
                  <svg
                    className="graph"
                    viewBox="0 0 340 260"
                    preserveAspectRatio="xMidYMid meet"
                    role="img"
                    aria-label="鸿门宴人物关系图谱演示：项羽居中，连接刘邦、范增、项伯、樊哙、项庄"
                  >
                    <g aria-hidden="true">
                      {EDGES.map((edge, index) => (
                        <line
                          key={`${edge.x1}-${edge.y1}-${edge.x2}-${edge.y2}`}
                          className={classNames("edge", edge.accent && "edge--accent")}
                          style={{ "--i": index } as CSSProperties}
                          pathLength={1}
                          x1={edge.x1}
                          y1={edge.y1}
                          x2={edge.x2}
                          y2={edge.y2}
                        />
                      ))}
                    </g>
                    <g>
                      {NODES.map((node, index) => (
                        <g
                          key={node.label}
                          className={classNames("node", node.center && "node--center")}
                          style={{ "--i": index } as CSSProperties}
                        >
                          <circle className="node__dot" cx={node.cx} cy={node.cy} r={node.r} />
                          <text className="node__label" x={node.cx} y={node.labelY}>
                            {node.label}
                          </text>
                        </g>
                      ))}
                    </g>
                  </svg>
                </div>
                <div className="copilot__info">
                  <p className="copilot__kicker">鸿门宴 · 公元前 206 年</p>
                  <h3>项羽 × 刘邦</h3>
                  <p>范增数示意项羽杀刘邦，项伯以身翼蔽沛公，樊哙闯帐护主。项羽未从范增之谋，放刘邦归去。</p>
                </div>
              </div>
            </aside>
          </div>

          <div className="demo__controls">
            <button type="button" className="demo__replay" onClick={() => setRunId((current) => current + 1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <use href="#icon-refresh" />
              </svg>
              重播演示
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}