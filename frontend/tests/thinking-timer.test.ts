import { describe, expect, it } from "vitest";

import {
  THINKING_LABEL_PREFIX,
  normalizeThinkingSeconds,
  thinkingLabel,
} from "@/lib/thinking-timer";

/**
 * V1.0.8.1 思考计时器文案（纯函数单测）。
 *
 * 验收口径：聊天界面最新 AI 气泡位置显示「史令正在查阅史料 (已思考 X 秒)…」，
 * X 为从点击发送开始累计的整秒数，连点/非法值不能把 UI 搞崩。
 */
describe("normalizeThinkingSeconds", () => {
  it("整秒数原样返回", () => {
    expect(normalizeThinkingSeconds(0)).toBe(0);
    expect(normalizeThinkingSeconds(1)).toBe(1);
    expect(normalizeThinkingSeconds(59)).toBe(59);
    expect(normalizeThinkingSeconds(600)).toBe(600);
  });

  it("小数向下取整（interval 抖动不会出现 1.999 秒）", () => {
    expect(normalizeThinkingSeconds(1.9)).toBe(1);
    expect(normalizeThinkingSeconds(9.999)).toBe(9);
  });

  it("负数 / 非数字 / Infinity 统一回退为 0", () => {
    expect(normalizeThinkingSeconds(-1)).toBe(0);
    expect(normalizeThinkingSeconds(Number.NaN)).toBe(0);
    expect(normalizeThinkingSeconds(Number.POSITIVE_INFINITY)).toBe(0);
    // 防御性上限：不可能出现 24 小时以上的真实等待。
    expect(normalizeThinkingSeconds(Number.MAX_SAFE_INTEGER)).toBe(86_400);
  });
});

describe("thinkingLabel", () => {
  it("文案与产品验收口径一致（史令正在查阅史料 + 已思考 X 秒）", () => {
    expect(thinkingLabel(0)).toBe("史令正在查阅史料 (已思考 0 秒)…");
    expect(thinkingLabel(1)).toBe("史令正在查阅史料 (已思考 1 秒)…");
    expect(thinkingLabel(42)).toBe("史令正在查阅史料 (已思考 42 秒)…");
  });

  it("前缀常量与拼接结果一致", () => {
    expect(thinkingLabel(7).startsWith(THINKING_LABEL_PREFIX)).toBe(true);
  });

  it("非法输入不会把 NaN 渲染进界面", () => {
    expect(thinkingLabel(-3)).toBe("史令正在查阅史料 (已思考 0 秒)…");
    expect(thinkingLabel(Number.NaN)).not.toContain("NaN");
  });
});