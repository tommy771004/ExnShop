# ScaleLens landing page design system

## Direction

- Editorial performance-tech rather than generic purple SaaS.
- Near-black navy canvas, true/cool white analysis surface, acid-lime action color, coral data accent.
- Open bands, rails, and data tracks; no default bento grid or decorative proof badges.

## Tokens

- Background: `#050d18`
- Background surface: `#081321`
- Light canvas: `#f7f9fb`
- Text on dark: `#f7f9fb`
- Ink on light: `#07111f`
- Primary accent: `#c8ff2f`
- Data accent: `#ff705f`
- Radius: `7px` controls, `16px` primary frames
- Border: crisp `1px`; shadows are reserved for the product scanner and product photo

## Typography and layout

- Display: heavy grotesk/system sans, tight tracking, 58–100px desktop and 46–78px mobile.
- Body: Traditional Chinese system sans at 17–20px with generous line height.
- Data: monospaced numerals for scores, dimensions, and section indices.
- Maximum content width: 1440px, 48px desktop gutters, 19px mobile gutters.

## Components and behavior

- Quiet header: brand, three anchors, login, one primary action.
- Scanner: niche input, active scanning state, score summary, opportunity sparkline, 19-dimension rail.
- Workflow: one horizontal rail on desktop, one vertical rail on mobile.
- Scoring model: selectable dimensions update contextual copy and score.
- Strategy output: open definition rows paired with a generated product photograph.
- Motion: restrained scan beam and product-photo hover; disabled by `prefers-reduced-motion`.

## Above-the-fold copy lock

- ScaleLens
- 產品 / 評分模型 / 工作流程 / 登入 / 開始研究
- 別再猜下一個爆品。
- 連接 Zendrop，從 19 個投放維度評估產品潛力，把選品、Hook 與放量策略整理成一份可執行的研究報告。
- 開始免費研究 / 查看分析範例
- 輸入細分賽道 / 居家收納 / 開始分析
- 摺疊式衣物整理板 / 綜合得分 / 8.9
- 放量潛力 / UGC 適配 / 市場飽和度
- 推薦產品 / 機會訊號 / 近 45 天 / 探索評分流程

## Part 2 extension

- Adds a dark research command rail followed by a true-white evidence canvas.
- Research sources use a selectable vertical rail; psychology dimensions use code-native tabs and evidence quotes.
- Five marketing angles use one open selectable list and one shared detail canvas—no repeated card grid.
- Top-three ranking and the first-test recommendation return to a dark decision rail.
- New navigation copy: `市場洞察`.
- The report uses the current first product from the PChome promotion page as its representative case.
- The source rail exposes one finding per research lane; the market snapshot covers bad reviews, needs, maturity, saturation, and awareness stage.
- Research date, source boundary, paraphrased-language disclosure, and the non-live nature of the rerun interaction remain visible in the UI.

## Part 3 Playwright evidence

- `npm run research:pchome` opens the PChome promotion page and selected product with Playwright + Edge.
- The current snapshot captured 24 products and selected the first item: Mcdodo 67W GaN 2C1A charger.
- The same run records product-page evidence and indexed research for competitors, ads, reviews, TikTok, Amazon, and Reddit.
- Source access, HTTP status, timestamp, selected product, candidates, and research results are persisted in `src/data/pchome-playwright-snapshot.json`.
- The interface labels its button as a UI replay; it does not imply that a client-side click performs live crawling.
