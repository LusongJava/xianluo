---
kind: error_handling
name: 基于 Axios 拦截器的统一 HTTP 错误处理
category: error_handling
scope:
    - '**'
source_files:
    - src/api/request.ts
    - src/api/admin.ts
    - src/views/banners/index.vue
    - src/layouts/AdminLayout.vue
---

本仓库采用「Axios 响应拦截器集中处理 + 业务层 try/catch 兜底」的前端错误处理模式，未定义统一的业务错误码或自定义 Error 类型。

核心机制：
- HTTP 层集中处理：src/api/request.ts 通过 axios.create() 创建实例，在响应拦截器中统一处理网络异常与后端返回的 HTTP 状态码。401 时清除本地 token、跳转 /login、提示登录已过期；其他 HTTP 错误读取 error.response.data.message 并通过 ElMessage.error 弹出；无 response 时提示网络错误；所有异常最终 Promise.reject(error) 向上抛出。
- 请求头注入：请求拦截器自动从 localStorage.admin_token 注入 Authorization: Bearer <token>。

业务层处理方式：
各 .vue 组件在调用 API 后使用 try/catch 捕获 Promise 拒绝，成功路径用 ElMessage.success 反馈，失败路径仅 console.error 打印（因为拦截器已在 HTTP 层弹过一次）。需要用户确认的操作使用 ElMessageBox.confirm。

缺失与约定：
- 没有全局 Error 类或业务错误码枚举，错误语义依赖后端 data.message 字符串
- 没有全局 Vue 错误边界（如 app.config.errorHandler），运行时 JS 异常未被集中捕获
- 未使用 finally 统一关闭 loading 等收尾逻辑，每个调用处自行管理
- 上传接口（multipart/form-data）复用同一拦截器，未做特殊错误分支

开发者应遵循的规则：
1. 新增 API 一律通过 src/api/*.ts 中的函数发起，不要直接 import axios
2. 不要在业务层再次对 HTTP 错误弹窗，避免与拦截器重复提示
3. 如需区分不同操作的错误反馈，可在 catch 中追加特定 ElMessage 说明
4. 敏感操作前使用 ElMessageBox.confirm 二次确认
5. 若需扩展全局错误处理（如上报埋点），应在 request.ts 的响应拦截器中统一添加，而非散落各处