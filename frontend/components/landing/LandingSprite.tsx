/**
 * 官网首页（`/`）的内联 SVG 图标 / Logo 精灵（V1.0.8.2）。
 *
 * 由静态设计稿 `showcase.html` 的 `<svg class="svg-sprite">` 1:1 移植：
 * - Logo 原为 8.7KB 的内联 base64 PNG，这里改为引用 `public/brand/shimai-mark.png`
 *   （两者字节完全一致，见 `scripts/` 发版核验记录），避免把 base64 塞进 JSX；
 * - `<symbol>` 保持原 id，页面里用 `<use href="#icon-xxx" />` 引用。
 */
export function LandingSprite() {
  return (
    <svg className="svg-sprite" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <symbol id="logo-shimai" viewBox="0 0 135 108">
        <image href="/brand/shimai-mark.png" width="135" height="108" />
      </symbol>
      <symbol id="icon-github" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.09.68-.22.68-.48 0-.24-.01-.87-.01-1.7-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02.8-.22 1.65-.33 2.5-.33s1.7.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85 0 1.34-.01 2.42-.01 2.75 0 .27.18.58.69.48A10.01 10.01 0 0 0 22 12c0-5.52-4.48-10-10-10Z"
        />
      </symbol>
      <symbol id="icon-arrow" viewBox="0 0 24 24">
        <path
          d="M5 12h14M13 6l6 6-6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="icon-arrow-up" viewBox="0 0 24 24">
        <path
          d="M12 19V5M6 11l6-6 6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="icon-refresh" viewBox="0 0 24 24">
        <path
          d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="icon-lock" viewBox="0 0 24 24">
        <rect x="4.5" y="10" width="15" height="10.5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="12" cy="15.2" r="1.3" fill="currentColor" />
      </symbol>
      <symbol id="icon-mail" viewBox="0 0 24 24">
        <rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="m4 7 8 6 8-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="icon-douyin" viewBox="0 0 24 24">
        <path
          d="M14.5 3v10.2a4.3 4.3 0 1 1-3.6-4.24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path d="M14.5 3c.4 2.4 2 4.1 4.5 4.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </symbol>
      <symbol id="icon-check" viewBox="0 0 24 24">
        <path
          d="m5 12.5 4.3 4.3L19 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="icon-copy" viewBox="0 0 24 24">
        <rect x="9" y="9" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6a3 3 0 0 0-3 3v6.5A2.5 2.5 0 0 0 5.5 15"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="icon-terminal" viewBox="0 0 24 24">
        <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="m6.5 9 3 3-3 3M13 15h4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="icon-image" viewBox="0 0 24 24">
        <rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="8.5" cy="9.5" r="1.6" fill="currentColor" />
        <path
          d="m4 17 5-5 4 4 2.5-2.5L21 19"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="tech-next" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="11" fill="#0a0a0a" />
        <path
          d="M8.7 16.4V7.6l7.6 9.4V7.6"
          fill="none"
          stroke="#fff"
          strokeWidth="1.55"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
      <symbol id="tech-fastapi" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="11" fill="#009688" />
        <path d="M13.3 4.3 7 13.2h3.9l-.9 6.5 6.6-9.3h-4.1z" fill="#fff" />
      </symbol>
      <symbol id="tech-chroma" viewBox="0 0 24 24">
        <circle cx="9" cy="9" r="5.4" fill="#f5c84c" />
        <circle cx="15" cy="9" r="5.4" fill="#e4694f" fillOpacity="0.88" />
        <circle cx="12" cy="14.6" r="5.4" fill="#4f7fae" fillOpacity="0.88" />
      </symbol>
      <symbol id="tech-xiaohong" viewBox="0 0 24 24">
        <rect x="1" y="1" width="22" height="22" rx="6" fill="#8a3b2e" />
        <text x="12" y="16.6" textAnchor="middle" fontFamily="serif" fontSize="12.5" fill="#f6f2e9">
          红
        </text>
      </symbol>
    </svg>
  );
}