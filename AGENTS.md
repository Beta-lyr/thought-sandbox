# Repository Guidelines

## 项目结构

Thought Sandbox 是使用 React、TypeScript、Vite 和 Tailwind CSS 的单页应用。入口是 `src/main.tsx`，路由定义在 `src/app/router.tsx`。页面位于 `src/pages/`，布局位于 `src/layouts/`，全局样式位于 `src/styles/index.css`。原样发布的静态资源放在 `public/`。

在 `src/experiments/` 下按实验划分模块。实验之间保持独立，规则和状态转换优先用纯 TypeScript 实现，与界面和渲染分离。实际复用的基础能力放入 `src/shared/`，该目录不依赖页面、布局或具体实验。

## 开发与构建

使用 `.node-version` 指定的 Node.js 24.14.1，在仓库根目录运行命令。

- `npm ci` 按锁文件安装依赖。
- `npm run dev` 启动 Vite 开发服务器，支持热更新。
- `npm run lint` 运行 ESLint，检查 TypeScript 和 React 代码。
- `npm run build` 运行 TypeScript 检查并生成 `dist/`。
- `npm run preview` 预览构建产物。`npm run cf:dev` 构建后启动 Wrangler 本地服务器。

运行测试、lint、构建或代码生成时，允许使用已被 `.gitignore` 忽略的标准工具缓存目录（如 `node_modules/.tmp/`、`node_modules/.vite/`），无需修改 `tsconfig*.json` 里的默认 `tsBuildInfoFile` 路径；但不要在仓库内创建未被忽略的临时产物（确需写入仓库内指定目录时须由用户明确指定，完成后列出文件）。

## 部署与 CI/CD

- 站点通过 **Cloudflare Workers Static Assets** 托管部署，配置位于 `wrangler.jsonc`（`assets.directory: "./dist"`，`not_found_handling: "single-page-application"`）。
- `main` 分支更新并推送到远端后，会触发 Cloudflare 自动构建与部署（执行构建输出 `./dist/`）。
- 本项目为纯前端静态站点，无服务端 Worker 业务逻辑；Three.js / WebGL / Canvas / 模拟计算全部打包进 `./dist/assets/` 并在访客浏览器端运行（需注意单个静态资源文件不超过 Workers Static Assets 的 25 MiB 上限，重型渲染库通过路由按需懒加载分包）。

## 代码风格

TypeScript 和 TSX 沿用两个空格缩进、单引号和省略行尾分号的风格。组件文件用 PascalCase（如 `HomePage.tsx`），路由目录用 kebab-case（如 `not-found/`）。跨目录导入使用 `@/` 指向 `src/`。Lint 规则以 `eslint.config.js` 为准。

## 验证变更

目前未配置自动化测试、测试文件命名约定或覆盖率门槛。变更后运行 lint，并按需检查构建。涉及路由或布局时，手动验证 `/`、`/lab`、`/about` 和未知路径，检查导航及窄屏布局。

## 提交与拉取请求

默认直接在 `main` 分支修改，完成后仅执行 `commit`，不要自动 `push`（由用户手动推送）。提交写成 `[feat] add experiment page` 或 `[fix] restore navigation`，历史提交也使用 `[refactor]` 和 `[chore]`。若通过 PR 提交，简述变更和验证结果，有相关议题时附链接，界面变更附截图。仅在明确要求时更新变更日志。
