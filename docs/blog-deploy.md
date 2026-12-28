# Dosk 博客部署

本地和 GitHub Actions 可以用 Node.js 24。运行 `npm ci`、`npm test`、`npm run build`。
本地、Vercel 和 GitHub Pages 的 RSS 构建均使用 package.json 里 hugo-bin.version 指定的 Hugo。
`npm run dev` 仅启动 Hugo，包含草稿，不运行 Vercel Functions。

## 后台登录

1. 在 [GitHub OAuth Apps](https://github.com/settings/developers) 为后台创建独立 OAuth App。
   首页填 `https://dosk.win`，Authorization callback URL 填 `https://dosk.win/api/auth/callback`。
2. 在 Vercel 项目的 Production 环境添加 `CMS_CLIENT_ID` 和 `CMS_CLIENT_SECRET`。
   只使用新凭据，旧 Gitalk 密钥已经出现在公开页面及 Git 历史里。
3. 部署后用无痕窗口从 `https://dosk.win/admin/` 登录，确认可读取文章列表、编辑预览和退出。
   回调固定到正式域名，仅接受 SpringHack 的 GitHub 用户 ID 2389889。
   确认旧 OAuth App 没有其他使用者后，撤销旧密钥。
4. 后台继续使用 GitHub 的 `public_repo` 权限，可写范围包括该账号可写的其他公开仓库。
   CMS 会把访问令牌保存在同源 localStorage。请只在可信设备上登录。
   账号校验限制的是登录回调，静态编辑器页面本身仍公开可访问。

## 评论

为 [Giscus](https://github.com/apps/giscus) 安装授权时选择 `springhack/springhack`。
保持 Discussions 和 Announcements 分类可用，再触发 Vercel 构建。
构建会查询分类 ID，失败时显示仓库 Discussions 链接。也可以在 Vercel 设置
`HUGO_GISCUS_CATEGORY_ID` 固定分类 ID，避免构建时依赖外部查询。
讨论按 pathname 匹配，旧 Gitalk Issues 保留原样。
