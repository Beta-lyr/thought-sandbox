# Thought Sandbox（思想沙盒）设计与架构规范

> 文档状态：v1.0（已确认采用方案 B「古典星图 / 观测台」与「诚实星图」空域原则）
> 适用范围：网站外壳、公共布局、页面样式系统、作品注册与模块边界规范。

## 1. 项目定位与约束

- **定位**：融合历史、哲学、社会学、文明演化与数字艺术的交互式思想实验平台，作为个人长期创作的独立载体。
- **理念**：以历史为镜，以规则为笔，以代码构建思想。
- **技术约束**：纯前端静态构建，部署于 Cloudflare Workers Static Assets（见 `wrangler.jsonc`，启用 `single-page-application` 回退）；无后端、无在线数据库、无付费 API，优先用代码程序化生成视觉内容。
- **思想原则**：
  1. 先让用户体验，再引导用户思考。
  2. 不强行灌输观点，不设置道德标准答案。
  3. 明确区分历史事实、哲学理论、虚构演绎与模拟假设。
  4. 尽量让结果由规则产生，而非预设结局。

## 2. 美术与 UI 规范（古典星图 / 观测台）

### 2.1 视觉意象

站点外壳采用 **17 世纪天文铜版星图 / 精密观测台** 的克制气质：深青石板底、羊皮纸色文字、极细赤经赤纬参考线与暗黄铜强调色。

它负责提供安静、稳定、耐看的观测与索引环境；具体思想实验进入全屏后，拥有完全独立的视觉风格（如深色培养皿、水墨宣纸、深空着色器等）。

### 2.2 明确禁止的风格陷阱（去 AI 味红线）

- 禁止使用纯黑 `#000000` / `neutral-950` 作为大面积主背景。
- 禁止使用发光粒子、模糊光晕滤镜（glow / bloom）、霓虹色或紫青科技渐变。
- 禁止使用毛玻璃卡片、浮空阴影卡片矩阵或无意义的圆角胶囊按钮（`rounded-full`）。
- 禁止使用居中对称的“宣言式落地页”排版（ eyebrow → 居中细横线 → 超大细体标题 → 两个胶囊按钮 ）。
- 禁止滥用超宽字距的大写英文装饰标签（如 `tracking-[0.4em]`）。

### 2.3 色彩系统（Design Tokens）

单一深色主题，定义在 `src/styles/index.css` 的 `@theme` 与 `:root` 中，并声明 `color-scheme: dark`：

| Token | 色值 | 用途 |
| --- | --- | --- |
| `--color-canvas` | `#12161b` | 页面主背景（深青石板灰） |
| `--color-plate` | `#101419` | 星图画板底色 |
| `--color-surface` | `#181e25` | 观测说明面板、表格悬停底色 |
| `--color-ink` | `#e6e0d2` | 主文字（羊皮纸白） |
| `--color-ink-muted` | `#9da4ab` | 次级文字与说明（对比度 > 6.5:1） |
| `--color-brass` | `#c9af7f` | 暗黄铜强调色（选中态、主交互、焦点环、坐标标记） |
| `--color-brass-soft` | `rgba(201, 175, 127, 0.28)` | 星图连线与辅助坐标强调 |
| `--color-rule` | `rgba(230, 224, 210, 0.16)` | 1px 装饰性分割细线、星图参考网格 |
| `--color-rule-strong` | `rgba(230, 224, 210, 0.44)` | 交互控件边框与表头下划线（保障清晰边界） |

无障碍要求：
- 常规正文与标签对比度至少 `4.5:1`，交互控件边界与焦点指示至少 `3:1`。
- 不得仅靠颜色传达选中或状态，需同时结合下划线、边框、符号或文字。
- 在 `@media (forced-colors: active)` 下依赖系统色关键字与原生边框/轮廓，不依赖阴影或背景图。

### 2.4 字体与排版

优先使用系统原生字体栈，避免首屏加载庞大的全量中文字体文件：

- **衬线标题（`--font-serif`）**：`"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", Georgia, serif`
  用于站名、页面 `<h1>`、作品标题与引用句。
- **正文无衬线（`--font-sans`）**：`-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Segoe UI", sans-serif`
  用于说明段落、导航与交互文本。
- **等宽数字（`--font-mono`）**：`ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`，配合 `font-variant-numeric: tabular-nums`
  用于编号、星图坐标、版本号、计数与实验参数。

字号下限：正文与界面标签（含 SVG 文本）不小于 `12px`。

### 2.5 形态、间距与交互

- 圆角限制在 `0px–2px`（主按钮与画框统一 `2px`），禁止阴影堆叠。
- 布局以不对称分栏、共享 `1px` 细线和水平分割表格为主，保证 `320px` 窄屏下自然折叠为单列。
- 键盘焦点统一使用 `:focus-visible`，以 `2px solid var(--color-brass)` 与 `outline-offset: 3px` 呈现。
- 尊重 `prefers-reduced-motion: reduce`，减少不必要的过渡或动画。
- 提供跳过导航链接（`跳转到正文`）、单一 `<main>`、清晰 `<h1>`–`<h3>` 层级；SPA 路由切换同步更新 `document.title`。

## 3. 内容呈现规则（诚实星图原则）

**站点只展示真实已完成并可体验的作品（`status` 为 `demo` 或 `published`），不在星图或目录中放置未开发的占位星标或“规划中”卡片。**

- 作品尚未上线时，首页星图呈现**观测台空域底图**：赤纬环、方位角刻度与六大思想领域的象限坐标（历史之镜、文明兴衰、人性实验室、哲学迷宫、社会沙盒、宇宙与存在），并坦诚标注当前收录数为 `00`。
- `/lab` 目录页在无作品时展示正式表头与空观测记录说明，不填充虚构条目。
- 后续每完成一个可体验作品（含 Demo），只需在注册表登记其元数据与懒加载入口，星图与目录会自动呈现对应星标和条目。

## 4. 布局分层与架构设计

### 4.1 技术栈定型

- React 19 + TypeScript 6 + Vite 8 + Tailwind CSS v4 + React Router 8
- 部署：Cloudflare Workers Static Assets（`wrangler.jsonc`）
- 克制原则：暂不引入重量级 UI 组件库、全局状态库、深浅主题切换器或提前抽象通用游戏引擎。

### 4.2 目录职责

```text
src/
├── app/            # 应用入口与路由表（App.tsx / router.tsx）
├── layouts/        # 公共页面壳（SiteLayout.tsx / ExperimentLayout.tsx）
├── pages/          # 路由页面（home / experiments / about / not-found）
├── experiments/    # 各独立实验模块与统一注册表（registry.ts）
├── shared/         # 轻量公共能力，不依赖 app、pages、layouts 或具体实验
└── styles/         # 全局样式与 Design Tokens（index.css）
```

### 4.3 双布局解耦

- **`SiteLayout`（已实现）**：服务于 `/`、`/lab`、`/about` 与 `*`（404）。保持古典星图统一外壳、顶栏导航、skip-link 与简洁页脚（版本号与 `package.json` 的 `0.1.0` 对齐）。
- **`ExperimentLayout`（已实现）**：服务于 `/lab/:slug`（由 `router.tsx` 基于 `EXPERIMENTS` 动态注册并懒加载）。全屏释放画布，隐藏网站页眉页脚，内置错误边界与加载态，并在角落提供可收起的极简控制条（返回星图/目录、编号与标题、说明与假设抽屉，支持 `Escape` 关闭）。实验自身的启停、重置与参数调节由实验模块内部负责；未登记的 `slug` 会落入 `SiteLayout` 的 404 页面。**不得把外壳颜色强加给实验画布本身。**

### 4.4 作品注册表约定（`src/experiments/registry.ts`）

- 维护 `THOUGHT_DOMAINS`（六大思想领域象限元数据：ID、名称、赤经方位范围、简要说明）。
- 定义 `ExperimentMeta` 接口：`slug`、`id`、`title`、`domainId`、`status`（`'demo' | 'published'`）、`coord`（赤经/赤纬与星图位置）、`question`、`medium`、`epistemicNote`（区分史实/理论/虚构/模拟假设）、`load`（动态 `import()` 懒加载入口）。
- `EXPERIMENTS` 仅登记真实已完成并可体验的作品（当前已登记 `01 星河回响` 与 `02 凡人行迹图` 两个 Demo），严格遵守诚实星图原则。
- PixiJS、Three.js、D3 等重型库仅随对应作品的 `load` 动态引入，不进入站点首屏包。

### 4.5 单个实验内部分层（后续验证）

待首个实验（如《善恶之间》Demo）启动时，实验目录优先按三层组织：

1. `model/`：纯 TypeScript 状态、规则与 `step(dt)`，零 DOM / React / 渲染依赖（复杂计算后续可迁入 Web Worker）。
2. `render/`：Canvas 2D / PixiJS / Three.js 绘制与画布输入绑定，仅读取模型状态或快照。
3. `ui/` 与入口组件：薄 React 壳，负责挂载画布、节流展示统计信息与呈现“规则与假设”说明。

## 5. 当前阶段状态

- **已完成**：固定本设计规范文档、建立色彩与排版 Tokens、完成 `SiteLayout` / `ExperimentLayout` 双布局与 `/`、`/lab`、`/about`、404 页面重构，并接入两个独立懒加载 Demo：《星河回响》（`/lab/galaxy-echo`，Three.js + GLSL）与《凡人行迹图》（`/lab/mortal-journey-map`，Canvas 2D 古卷水墨舆图）。
- **下一步**：对比体验多个 Demo 方向，根据叙事吸引度、视觉质感与扩展成本决定后续重点打磨的作品。
