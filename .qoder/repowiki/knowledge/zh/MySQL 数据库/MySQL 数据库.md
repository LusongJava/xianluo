---
kind: external_dependency
name: MySQL 数据库
slug: mysql
category: external_dependency
category_hints:
    - vendor_identity
scope:
    - '**'
---

### 数据存储
- 后端服务连接 MySQL 数据库 `xlgj`
- 存储用户、技师、订单、服务分类、Banner 等业务数据
- 前端不直接连接数据库，通过后端 API 间接访问数据