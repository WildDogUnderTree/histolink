/**
 * 思考计时器文案（V1.0.8.1 移动端适配与思考计时器补丁）。
 *
 * 本地 XiaoHong-v1 在「深度思考」/ 检索阶段首字较慢，前端在等待首个流式正文期间
 * 展示「史令正在查阅史料 (已思考 X 秒)…」，让用户明确感知系统仍在工作。
 *
 * 抽成纯函数，便于单测覆盖边界（负数 / 小数 / 非数字 / 超长时间）。
 */

/** 等待首字时的固定前缀（与产品验收文案一致）。 */
export const THINKING_LABEL_PREFIX = "史令正在查阅史料";

/**
 * 把已思考秒数归一化为安全整数：非法值按 0 处理，小数向下取整，负数钳到 0。
 * 上限只做防御性保护（24h），正常等待远达不到。
 */
export function normalizeThinkingSeconds(seconds: number): number {
  if (typeof seconds !== "number" || !Number.isFinite(seconds)) return 0;
  return Math.min(86_400, Math.max(0, Math.floor(seconds)));
}

/** 生成「史令正在查阅史料 (已思考 X 秒)…」文案。 */
export function thinkingLabel(seconds: number): string {
  return `${THINKING_LABEL_PREFIX} (已思考 ${normalizeThinkingSeconds(seconds)} 秒)…`;
}