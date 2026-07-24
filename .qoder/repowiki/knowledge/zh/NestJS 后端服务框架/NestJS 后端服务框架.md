---
kind: external_dependency
name: NestJS 后端服务框架
slug: nestjs
category: external_dependency
category_hints:
    - vendor_identity
scope:
    - '**'
---

### 后端服务框架
- 本项目为前端管理后台，通过 HTTP API 调用同级目录 `h:\xiangmu2\server` 中的 NestJS 后端服务
- 后端运行在 http://localhost:3000，提供 `/api/v1` 前缀的 RESTful API
- 前端通过 axios 配置 baseURL 指向后端地址进行前后端联调
- 后端包含用户、技师、订单、服务、Banner、文件上传等模块，支持 Swagger API 文档访问