# UX/UI 个人作品集

这是现有作品集的静态源码，包含飞凡 F7、融创供应商协同平台、德邦证券、百度搜索「故宫」和睡眠 APP 呼吸课程。网站使用原生 HTML、CSS 和 JavaScript，页面与资源位于 `dist/`，不需要安装前端依赖或重新生成页面。

## 本地检查

```bash
node scripts/verify-static.mjs
```

部署完成后，可检查公开页面与静态资源的 HTTP 响应：

```bash
node scripts/verify-production.mjs https://tatiana-profile.vercel.app
```

用任意静态服务器以 `dist/` 为网站根目录即可预览。项目链接使用根路径，因此不要直接通过 `file://` 打开 HTML。

## Vercel

导入此 GitHub 仓库时，选择 **Other** 作为框架，仓库根目录作为 Root Directory。仓库中的 `vercel.json` 已指定校验命令、`dist` 输出目录，以及五个项目的详情页路由。无需设置环境变量。

GitHub 的生产分支应设为 `main`；连接后，推送到 `main` 会触发生产部署，其他分支和 Pull Request 可用于预览。首页为 `/`，项目页位于 `/projects/<name>/`，机器可读目录位于 `/portfolio-content.md`。

## 回退

保留从原站点迁移的 Git 提交历史。代码回退可使用 `git revert <commit>` 创建新的回退提交；部署回退可在 Vercel 控制台将先前成功的部署重新设为生产版本。不要在共享的 `main` 分支强制推送或改写历史。

`.openai/hosting.json` 只保存原 Work Site 的项目标识和静态目录，不包含密钥，保留它用于原站点的历史溯源；Vercel 不读取该文件。
