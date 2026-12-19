# starter

基于 Next.js App Router 的前端应用。代码按 [Feature-Sliced Design](https://feature-sliced.design) v2.1 组织，Next.js 接法见 [Usage with Next.js](https://fsd.how/docs/guides/tech/with-nextjs/)。Next.js 路由在仓库根目录的 `app/`。FSD 的 app、pages 层写成 `src/_app`、`src/_pages`。

Agent 在改代码时从 [`AGENTS.md`](AGENTS.md) 进入，按主题阅读 [`docs/agent/`](docs/agent/)。

## 分支

`main` 是前端模板，也是三个功能分支的共同基线。`with-full-stack` 和 `with-blog` 直接从 `main` 派生。`with-better-auth` 从 `with-full-stack` 派生，共享数据库和 tRPC 实现。

| 分支               | 包含                                                                  |
| ------------------ | --------------------------------------------------------------------- |
| `main`             | Next.js、Tailwind CSS、shadcn/ui、next-intl                           |
| `with-full-stack`  | `main`，加上 Drizzle、PostgreSQL、tRPC、TanStack React Query          |
| `with-better-auth` | `with-full-stack`，加上 Better Auth 邮箱及 OAuth 登录和受保护的控制台 |
| `with-blog`        | `main`，加上 Qino 和 MDX 博客                                         |

公共改动先提交到 `main`。更新本地 `main` 后，先 rebase 全栈分支，再把登录分支的专属提交移到新版全栈分支上。博客分支直接 rebase 到 `main`。

```bash
old_full_stack=$(git rev-parse with-full-stack)
git switch with-full-stack
git rebase main
git switch with-better-auth
git rebase --onto with-full-stack "$old_full_stack"
git switch with-blog
git rebase main
```

## 从分支开始

选一条分支当模板，用它的代码作为新项目的起点。把 `with-better-auth` 换成上表里的分支名。

```bash
mkdir /path/to/new-project && cd /path/to/new-project
git init -b main
git remote add origin git@github.com:sun0225SUN/<新仓库>.git

git fetch git@github.com:sun0225SUN/starter.git with-better-auth
git checkout -B main FETCH_HEAD
git push -u origin main
```

新项目目录已经是 git 仓库时，从 `git fetch` 开始。`origin` 指向新项目仓库。远程 `main` 上已有提交时，这次 `git push` 会被拒绝。

## 技术栈

- Next.js 16、React 19、TypeScript
- Bun
- next-intl（`en` 为默认语言，不带前缀；`zh` 使用 `/zh`）
- tRPC、TanStack React Query（RSC 预取与 hydration）
- Drizzle ORM、PostgreSQL 18
- TanStack Form、Zod
- Better Auth（邮箱密码、Google、GitHub）
- Tailwind CSS 4、shadcn/ui
- Zustand
- Biome、Lefthook、czg、Vitest

## 开发

```bash
bun install
cp .env.example .env.local
# 使用 `openssl rand -base64 32` 生成 BETTER_AUTH_SECRET
# 生产环境再填 NEXT_PUBLIC_UMAMI_HOST 和 NEXT_PUBLIC_UMAMI_WEBSITE_ID
bun run db:up
bun run db:migrate
bun run dev
```

`db:up` 使用 Docker Compose 启动本地 PostgreSQL 18，并等到数据库接受连接后再返回。开发服务器默认在
[http://localhost:3000](http://localhost:3000)。停止数据库运行：

```bash
bun run db:down
```

### 账号邮件

将 `BETTER_AUTH_URL` 设为当前站点的完整地址（含端口）。邮箱注册后需要点击验证链接，验证成功会自动登录。未验证的账号用正确密码登录时，会再次发送验证邮件。验证和密码重置链接均在一小时后过期。重置密码后，所有设备都需要重新登录。

- 本地不填 `RESEND_API_KEY` 时，邮件会保存为 `.local/mail/` 下的 HTML 文件。按终端提示打开对应文件即可测试。文件含私人链接，请勿分享，测试后可删除。
- 开发时仅填写 `RESEND_API_KEY` 会使用 Resend 测试发件人，只能发给自己的 Resend 账号邮箱。
- 生产环境需配置 `RESEND_API_KEY` 和 `RESEND_EMAIL_DOMAIN`（已在 Resend 验证的域名，如 `mail.example.com`），发件人为 `noreply@该域名`。未配置时注册、重发和找回密码请求会返回服务不可用。

### 数据库迁移

修改 `src/shared/db/schema/` 下的表定义后，生成并应用新的迁移：

```bash
bun run db:generate
bun run db:migrate
bun run db:seed
```

执行 `bun run db:seed` 会幂等地初始化默认超级管理员账号（`admin@gmail.com` / `starter`，角色 `super_admin`，已验证邮箱）。线上部署时 `vercel-build` 会自动依次执行 `drizzle-kit migrate` 与 `bun run db:seed`，首次部署即自带超级管理员账号，后续重新部署不会覆盖已修改的密码（线上首次登录后请及时修改默认密码）。

```bash
bun run build
bun run lint
bun run format
bun run test
```

提交标题使用英文，格式为 `:sparkles: feat(scope): subject`，最多 50 字符。正文用英文项目符号说明行为变化和验证。完整的格式、拆分和 Agent 提交流程见 [提交约束](docs/agent/commit.md)。手动提交时可运行 `bun cz`。Lefthook 会格式化已暂存文件、用 Commitlint 校验提交信息，并在推送前运行单元测试。

## 目录

```text
app/                       Next.js 路由，只做组合和框架入口
proxy.ts                   Next.js 代理
messages/                  文案目录，由 next-intl 直接加载
src/_app/                  FSD app：provider、全局样式、全应用的路由和 i18n
src/_pages/<slice>/        一个路由对应一个切片
src/widgets/<slice>/       跨页面复用的大块界面
src/features/<slice>/      复用的用户动作
src/entities/<slice>/      业务实体
src/shared/                不含产品行为的基础代码
```

tRPC 的根路由、React Query 客户端和 RSC hydration 位于 `src/_app/trpc`；各页面的业务 router 放在对应切片的 `api` segment，并由根路由组合。HTTP 入口保持为薄 Route Handler：`app/api/trpc/[trpc]/route.ts`。

层从上到下是 `_app`、`_pages`、`widgets`、`features`、`entities`、`shared`。文件只能引用自己所在的切片，以及更低的层。同一层的切片互不引用。`_app` 和 `shared` 没有切片，里面的 segment 可以互相引用。

切片对外只通过 `index.ts`。切片内部用相对路径引用具体文件。`shared/ui` 和 `shared/lib` 按组件或主题各自提供公开 API，例如 `@/shared/ui/button`。

常用 segment：

| Segment  | 内容                          |
| -------- | ----------------------------- |
| `ui`     | 界面                          |
| `model`  | 类型、schema、store、业务逻辑 |
| `api`    | 请求与数据映射                |
| `lib`    | 该切片内部使用的库代码        |
| `config` | 配置和功能开关                |

不使用 `processes` 层，也不把 `components`、`hooks`、`utils`、`types` 当作 segment 名。

新增模块直接放进对应的层。分层约束写在 [`docs/agent/architecture.md`](docs/agent/architecture.md)。

## 贡献者

<!-- readme: collaborators,contributors -start -->
<table>
	<tbody>
		<tr>
            <td align="center">
                <a href="https://github.com/sun0225SUN">
                    <img src="https://avatars.githubusercontent.com/u/79169717?v=4" width="100;" alt="sun0225SUN"/>
                    <br />
                    <sub><b>Guoqi Sun</b></sub>
                </a>
            </td>
		</tr>
	<tbody>
</table>
<!-- readme: collaborators,contributors -end -->
