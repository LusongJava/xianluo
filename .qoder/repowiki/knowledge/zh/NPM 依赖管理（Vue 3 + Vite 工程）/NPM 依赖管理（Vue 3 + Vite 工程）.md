---
kind: dependency_management
name: NPM 依赖管理（Vue 3 + Vite 工程）
category: dependency_management
scope:
    - '**'
source_files:
    - package.json
    - package-lock.json
---

本仓库采用标准的 NPM 生态进行前端依赖管理，核心由 package.json 声明依赖、package-lock.json 锁定版本，配合 Vite 构建工具链完成安装与构建。

1. 使用的系统与工具
- 包管理器：NPM（通过 package-lock.json lockfileVersion: 3 可确认）。
- 构建/开发服务器：Vite（vite 作为 devDependencies 与 scripts 入口）。
- TypeScript 类型检查：vue-tsc 在 build 脚本中前置执行，确保类型安全后再打包。
- 无 vendoring / 私有 registry 配置：未发现 .npmrc、pnpm-lock.yaml、yarn.lock 或 vendor/ 目录，也未见 registry=、@scope: 等私有源配置。

2. 关键文件
- package.json：声明项目元信息、scripts、dependencies 与 devDependencies。
- package-lock.json：记录所有已解析依赖的精确版本与 integrity，用于保证团队与 CI 环境安装一致性。
- tsconfig.app.json / tsconfig.node.json / tsconfig.json：TypeScript Project References 多配置，虽不直接管理依赖，但影响 vue-tsc 对依赖类型的解析范围。

3. 架构与约定
- 依赖分层清晰：
  - dependencies：运行时依赖，包括 Vue 3 (vue)、路由 (vue-router)、状态管理 (pinia)、UI 组件库 (element-plus 及图标包 @element-plus/icons-vue)、HTTP 客户端 (axios)。
  - devDependencies：构建与开发期依赖，包括 vite、@vitejs/plugin-vue、typescript、vue-tsc、@types/node、@vue/tsconfig。
- 版本策略：
  - 运行时代码使用 ^ 前缀（如 "vue": "^3.5.39"），允许小版本/补丁升级，兼顾稳定性与更新灵活性。
  - 构建工具链中的 typescript 使用 ~ 前缀（"~6.0.2"），仅允许补丁升级，避免大版本变更引入破坏性更新。
- 构建流程约定：build 脚本先执行 vue-tsc -b 再 vite build，强制在打包前完成全量类型检查，防止类型错误进入产物。

4. 开发者应遵循的规则
- 新增依赖时区分 dependencies 与 devDependencies：仅在运行时加载的包放入前者，仅构建/测试/类型检查用的包放入后者。
- 优先使用 ^ 保持小版本兼容；对编译器、构建器等易发生破坏性更新的工具使用 ~ 锁定补丁版本。
- 任何依赖变更后提交并推送 package-lock.json，确保团队成员与 CI 拉取到完全一致的依赖树。
- 如需接入私有 npm 源或企业镜像，应在仓库根添加 .npmrc 并在 README 中说明，避免本地环境变量差异导致安装失败。
- 不要将 node_modules 纳入版本控制；若需离线缓存，建议在 CI 层缓存 ~/.npm 而非锁死第三方源码。