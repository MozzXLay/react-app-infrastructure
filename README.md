# React App Infrastructure

一套以 React 19、TypeScript、Vite 和 Ant Design 为核心的通用前端基础设施。原项目中的遥感算法、任务、文件、图表、Markdown/PDF 等业务能力已移除，只保留可复用的应用骨架。

## 通过模板创建项目

在 GitHub 仓库页面点击 **Use this template** 创建新仓库，然后更新 `package.json` 中的项目名称和本 README 的标题。

## 环境要求

- Node.js >= 22.12（推荐使用仓库当前验证过的 Node.js 24）
- npm >= 10

## 开始使用

```bash
cp .env.example .env.local
npm install
npm run dev
```

开发服务器默认运行在 <http://127.0.0.1:3000>。

## 常用命令

| 命令                | 作用                 |
| ------------------- | -------------------- |
| `npm run dev`       | 启动开发服务器       |
| `npm run build`     | 类型检查并生成生产包 |
| `npm run preview`   | 本地预览生产包       |
| `npm run typecheck` | 运行 TypeScript 检查 |
| `npm run lint`      | 运行 ESLint          |
| `npm run test`      | 运行 Vitest          |
| `npm run format`    | 使用 Prettier 格式化 |
| `npm run check`     | 执行完整质量检查     |

## 目录结构

```text
src/
├── app/                # 应用入口、Provider、路由和顶层错误边界
├── components/         # 跨页面复用组件
├── pages/              # 路由页面
├── shared/
│   ├── api/            # HTTP 客户端和通用请求能力
│   ├── config/         # 类型化环境配置
│   └── theme/          # 主题状态
├── styles/             # 全局样式
└── test/               # 测试环境初始化
```

## 目录与命名规范

- 组件和页面目录使用 PascalCase，例如 `AppLayout/`、`HomePage/`。
- 实现文件使用具名文件，例如 `AppLayout/AppLayout.tsx`，避免大量难以区分的 `index.tsx`。
- 目录中的 `index.ts` 只作为公开出口，不编写组件实现。
- 页面专用组件放在 `PageName/components/ComponentName/`，跨页面复用后再提升到 `src/components/`。
- 组件样式与实现文件同级，CSS Modules 使用 `ComponentName.module.css`。
- 类型导入使用 `import type`，跨层引用优先使用 `@/` 别名。

例如：

```text
pages/
└── UserListPage/
    ├── UserListPage.tsx
    ├── UserListPage.module.css
    ├── index.ts
    └── components/
        └── UserFilter/
            ├── UserFilter.tsx
            ├── UserFilter.module.css
            └── index.ts
```

## 环境变量

仅以 `VITE_` 开头的变量会暴露给浏览器，禁止在其中存放密钥。

- `VITE_API_BASE_URL`：浏览器请求的 API 前缀，默认 `/api`
- `VITE_API_PROXY_TARGET`：开发服务器的后端代理目标，仅由 Vite 配置读取

本地覆盖请写入被 Git 忽略的 `.env.local`。

## API 响应约定

所有接口使用统一响应结构：

```ts
type ApiResponse<TData> = {
  code: string
  message: string
  data: TData
  traceId: string
}
```

- 成功业务码固定为 `0000`，`request<TData>()` 会校验响应并直接返回 `data`。
- HTTP 非 2xx、非成功业务码和非法响应格式统一抛出 `ApiError`。
- 调用方应使用 `status` 和 `code` 判断错误类型，`message` 只用于展示。
- `ApiError.traceId` 用于关联服务端日志和问题排查。
- 每次请求自动生成合法的 `X-Request-Id`，也允许调用方显式覆盖。
- Web Access Token 只保存在内存中，通过 `setAccessToken()` 和 `clearAccessToken()` 管理。
- 请求默认启用凭证模式；刷新接口会读取 `coal_dispatch_csrf` Cookie 并发送 `X-CSRF-Token`。

## 扩展建议

- 新页面放入 `src/pages`，并在 `src/app/router.tsx` 注册。
- 跨页面组件放入 `src/components`，纯业务内组件就近放在页面目录。
- API 模块复用 `src/shared/api/httpClient.ts`，不要在组件内重复创建 Axios 实例。
- 鉴权、状态管理和错误上报应按实际产品需求添加，不预装未使用的依赖。
