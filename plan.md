# 故事分享网站 - 实施计划

## Context

从零构建一个功能完整的故事分享网站。用户要求：
- 技术先进、可扩展性强
- 便于后期维护
- 采用现代化技术栈

## 技术选型

| 层面 | 技术 | 理由 |
|------|------|------|
| 前端框架 | **Next.js 16 (App Router)** | React 生态最先进的框架，SSR/SSG 支持，文件路由，Server Components |
| 样式方案 | **Tailwind CSS** | 原子化 CSS，快速开发，易于维护 |
| 后端 | **Next.js API Routes** | 前后端一体，无需单独部署后端服务 |
| 数据库 ORM | **Prisma v6** | 类型安全的 ORM，自动迁移，支持多种数据库 |
| 数据库 | **SQLite (开发) → PostgreSQL (生产)** | SQLite 零配置快速启动，Prisma 一键切换生产数据库 |
| 认证 | **NextAuth.js v5 (beta)** | 业界标准认证方案，支持多种登录方式 |
| 语言 | **TypeScript** | 类型安全，更好的 IDE 支持和可维护性 |

## 核心功能

1. **用户系统** - 注册/登录（邮箱密码认证）
2. **故事发布** - 标题+内容+标签+封面图
3. **故事浏览** - 分页列表，按标签/作者筛选，搜索
4. **故事详情** - 阅读页，作者信息，发布时间
5. **互动系统** - 点赞、评论、收藏
6. **用户主页** - 个人资料，我的故事，我的收藏

## 数据库模型设计

```
User (id, name, email, avatar, bio, createdAt)
Story (id, title, content, excerpt, coverImage, authorId, published, createdAt, updatedAt)
Tag (id, name)
StoryTag (storyId, tagId)
Like (id, userId, storyId, createdAt)
Comment (id, content, userId, storyId, createdAt)
Favorite (id, userId, storyId, createdAt)
```

## 目录结构

```
stories_share/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── layout.tsx          # 根布局（导航栏 + 页脚）
│   │   ├── page.tsx            # 首页（故事列表）
│   │   ├── globals.css
│   │   ├── stories/
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx    # 故事详情页
│   │   │   └── new/
│   │   │       └── page.tsx    # 发布故事页
│   │   ├── tags/
│   │   │   └── [name]/
│   │   │       └── page.tsx    # 标签筛选页
│   │   ├── users/
│   │   │   └── [id]/
│   │   │       └── page.tsx    # 用户主页
│   │   ├── search/
│   │   │   └── page.tsx        # 搜索页
│   │   ├── favorites/
│   │   │   └── page.tsx        # 我的收藏页
│   │   ├── login/
│   │   │   └── page.tsx        # 登录页
│   │   ├── register/
│   │   │   └── page.tsx        # 注册页
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── register/route.ts
│   │       ├── stories/route.ts
│   │       ├── stories/[id]/route.ts
│   │       ├── comments/route.ts
│   │       ├── likes/route.ts
│   │       └── favorites/route.ts
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── SessionProvider.tsx
│   │   ├── StoryCard.tsx
│   │   ├── TagBadge.tsx
│   │   ├── LikeButton.tsx
│   │   ├── FavoriteButton.tsx
│   │   └── CommentSection.tsx
│   └── lib/
│       ├── prisma.ts           # Prisma 客户端
│       └── auth.ts             # NextAuth 配置
├── package.json
├── tsconfig.json
├── next.config.ts
├── .env
└── .gitignore
```

## 验证方式

1. `npm run dev` 启动开发服务器
2. 浏览器访问 `http://localhost:3000`
3. 测试注册、登录、发布故事、浏览、点赞、评论全流程
4. 使用 `npx prisma studio` 查看数据库数据是否正确
