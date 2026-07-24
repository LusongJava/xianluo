---
kind: build_system
name: Vite + Vue 3 构建系统
category: build_system
scope:
    - '**'
source_files:
    - package.json
    - vite.config.ts
    - tsconfig.json
    - tsconfig.app.json
    - tsconfig.node.json
---

本项目采用 Vite 作为构建工具与开发服务器，配合 Vue 3 单页应用架构。构建系统由以下核心组件构成：

**构建脚本与入口**
- `package.json` 定义三个 npm 脚本：`dev`（启动 Vite 开发服务器）、`build`（先执行 `vue-tsc -b` 进行类型检查再调用 `vite build` 打包）、`preview`（本地预览生产构建产物）。
- `vite.config.ts` 仅引入 `@vitejs/plugin-vue` 插件，保持最小化配置，未自定义别名、代理或分包策略。

**TypeScript Project References 多配置**
- 根 `tsconfig.json` 通过 `references` 聚合两个子配置，启用增量编译缓存（`tsBuildInfoFile` 指向 `node_modules/.tmp/`）。
- `tsconfig.app.json` 继承自 `@vue/tsconfig/tsconfig.dom.json`，面向浏览器端应用代码，包含 `src/**/*.ts|tsx|vue`，开启严格 lint 规则（`noUnusedLocals`、`noUnusedParameters`、`erasableSyntaxOnly`、`noFallthroughCasesInSwitch`）并允许 `.vue` 扩展名导入。
- `tsconfig.node.json` 面向 Node 侧构建脚本（当前仅 `vite.config.ts`），使用 `nodenext` 模块解析、`verbatimModuleSyntax` 和 `moduleDetection: force`，且 `noEmit: true` 表示不输出 JS。

**依赖与版本**
- 运行时依赖：Vue 3.5、Vue Router 4、Pinia 4、Element Plus 2、Axios 1。
- 开发依赖：Vite 8、TypeScript ~6.0、vue-tsc 3、@vitejs/plugin-vue 6。
- 包类型为 ESM（`"type": "module"`）。

**约定与约束**
- 构建流程强制先类型检查后打包，任何 TS 错误会阻断 `build` 命令。
- 未使用 Makefile、Dockerfile、CI 流水线或发布脚本；无跨平台交叉编译需求。
- 源码目录固定为 `src/`，静态资源位于 `public/`，遵循 Vite 默认约定。
- 未配置环境变量区分（如 `.env.development`/`.env.production`），也未在 vite.config 中设置 `base`、`build.rollupOptions` 等高级选项。