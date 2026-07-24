---
kind: frontend_style
name: 基于 Element Plus 的极简 CSS 样式体系
category: frontend_style
scope:
    - '**'
source_files:
    - src/style.css
    - src/main.ts
    - package.json
    - vite.config.ts
---

本仓库的前端样式体系非常轻量，核心由以下部分组成：

1. **UI 组件库**：使用 Element Plus（`element-plus@^2.14.3`）作为管理后台的主要 UI 框架，在 `src/main.ts` 中通过 `app.use(ElementPlus)` 全局注册，并引入其默认主题样式 `element-plus/dist/index.css`。图标通过 `@element-plus/icons-vue` 批量注册。

2. **全局样式**：仅有一个全局样式文件 `src/style.css`，包含最基础的 reset（margin/padding/box-sizing）、字体栈（优先 Helvetica Neue / PingFang SC / Microsoft YaHei）以及 `#app` 根容器的宽高设置。没有使用任何 CSS 预处理语言（SCSS/Less/Stylus），也没有 PostCSS、Tailwind 等工具链配置。

3. **构建与插件**：`vite.config.ts` 仅启用 `@vitejs/plugin-vue`，未添加任何 CSS 相关的 Vite 插件或自定义处理流程。

4. **设计系统现状**：项目尚未建立设计令牌（design tokens）、主题变量覆盖或统一的样式规范；所有页面组件目前直接复用 Element Plus 的默认外观，未见自定义主题文件或样式覆盖策略。

**开发者约定**：
- 新增全局样式应追加到 `src/style.css`，避免在各组件内重复定义基础 reset。
- 业务样式优先使用 Element Plus 提供的组件 API 和 CSS 变量进行定制，而非覆盖默认样式。
- 如需引入新的 CSS 预处理能力，应在 `vite.config.ts` 中统一配置，保持构建链路简洁。