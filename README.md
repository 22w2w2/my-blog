# 个人博客网站

一个纯静态的个人博客，支持密码保护、文章展示和相册功能。

## 功能特性

- **密码保护**：进入博客需要输入密码
- **响应式设计**：支持 PC 端和移动端访问
- **文章系统**：支持文章列表、详情查看
- **相册功能**：支持图片展示（需配置 R2 存储）
- **纯静态**：无需后端服务器，部署简单

## 文件结构

```
blog-site/
├── index.html      # 主页面
├── app.js          # 前端逻辑
├── articles.json   # 文章数据
└── README.md       # 说明文档
```

## 部署方式

### 方式一：Cloudflare Pages（推荐）

1. 注册 [Cloudflare](https://dash.cloudflare.com) 账号
2. 进入 Pages 页面，创建新项目
3. 上传本文件夹中的所有文件
4. 获得免费域名，如 `https://your-blog.pages.dev`

### 方式二：Vercel

1. 注册 [Vercel](https://vercel.com) 账号
2. 导入 GitHub 仓库或手动上传文件
3. 自动部署，获得域名

### 方式三：GitHub Pages

1. 创建 GitHub 仓库
2. 上传文件到仓库
3. 开启 GitHub Pages 功能

## 自定义配置

### 修改密码

编辑 `app.js` 文件，修改 `CONFIG.PASSWORD_HASH` 值：

```javascript
PASSWORD_HASH: '你的密码的MD5值'
```

可以使用在线 MD5 工具生成密码的 MD5 值。

默认密码：`abc123`

### 添加/修改文章

编辑 `articles.json` 文件，按以下格式添加文章：

```json
{
  "id": 6,
  "title": "文章标题",
  "summary": "文章摘要",
  "content": "文章内容",
  "date": "2024-05-01",
  "tags": ["标签1", "标签2"],
  "views": 0
}
```

### 配置相册（可选）

如果需要相册功能，需要配置 Cloudflare R2 存储：

1. 在 Cloudflare 控制台创建 R2 存储桶
2. 编辑 `app.js` 中的 `CONFIG.R2` 配置
3. 上传照片到 R2 存储桶

## 技术栈

- HTML5
- Tailwind CSS（CDN）
- Font Awesome（CDN）
- 原生 JavaScript

## 注意事项

- 前端密码验证仅提供基础保护，不适合存储高度敏感内容
- 建议定期备份 `articles.json` 文件
- 使用 HTTPS 部署以确保密码传输安全
