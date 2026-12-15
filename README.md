# 学习网站（GitHub Pages + Supabase 版）

带账号密码、按账号保存学习记录的独立刷题网站。纯静态前端，无构建步骤：
GitHub Pages 托管页面，Supabase 做登录（Auth）和数据库。

内置题库：Java Web 期末复习 54 题（单选 29 / 判断 10 / 填空 15，每题带解析与知识点）
+ 雅思原创散题 20 道 + 雅思原创篇章阅读 12 篇（每篇 13 题，分屏练习、限时、L/P/V 错因、划线、生词本）。支持在「题库」页导入 JSON 题库继续扩充。

## 部署步骤（约 10 分钟）

### 1. 注册 Supabase 并建项目
1. 打开 https://supabase.com ，用 GitHub 账号登录。
2. New project：名字随意（如 `xuexi`），区域选 Singapore，设一个数据库密码并自己保存好。
3. 等项目建好（约 1 分钟）。

### 2. 建表（跑 SQL）
1. Supabase 控制台左侧 **SQL Editor** → New query。
2. 把本仓库 `supabase/schema.sql` 的全部内容粘贴进去，点 **Run**。
3. 看到 Success 即可。SQL 里已开启 RLS：每个用户只能读写自己的记录。

### 3. 填前端配置
1. Supabase 控制台 **Settings → API**，复制：
   - **Project URL**
   - **anon / public key**（publishable key）
2. 打开本仓库 `js/config.js`，把 `YOUR_SUPABASE_URL` 和 `YOUR_SUPABASE_ANON_KEY` 换成上面两个值，保存并提交。

> anon key 是设计为可公开放在前端的 key，受 RLS 策略保护，放进公开仓库没问题。
> **千万不要**把 `service_role` key 放进前端或仓库，它能绕过全部权限。

### 4. 开 GitHub Pages
1. 把本目录推到你的 GitHub 仓库（仓库根目录就是本站根目录，含 `index.html`）。
2. 仓库 **Settings → Pages** → Source 选 **Deploy from a branch**，
   Branch 选 `main`、目录选 `/ (root)`，Save。
3. 等 1–2 分钟，页面会给出网址，形如 `https://<你的用户名>.github.io/<仓库名>/`。
   iPad / 手机 / 电脑打开这个网址即可，可「添加到主屏幕」当 App 用。

### 5. Supabase Auth 注意事项（重要）
- **邮箱确认**：Supabase 默认注册后要点邮箱确认链接才能登录。
  想注册完直接登录：控制台 **Authentication → Sign In / Providers → Email**，
  关闭 **Confirm email**。自己和同学用建议关掉，省事。
- **Site URL**：控制台 **Authentication → URL Configuration**，
  把 Site URL 改成你的 GitHub Pages 网址（第 4 步的地址），
  这样确认邮件 / 重置密码的跳转链接才会回到本站。

## 本地模式（不配 Supabase 也能用）
`js/config.js` 不填时网站自动降级为本地模式：账号和记录只存在当前浏览器
localStorage，适合先试用；填好配置后自动切云端模式，多设备同步。

本地预览：在本目录执行 `python3 -m http.server 8000`，打开 http://localhost:8000 。

## 功能
- 注册 / 登录 / 退出（邮箱 + 密码），未登录只能看首页介绍
- 练习：按学科 / 题型筛选，单选判断**点选即判**（对绿错红 + 解析），填空回车判分，
  随机顺序、收藏、键盘 1–4 选答案
- 模拟考试：自选学科 / 题量 / 限时，答题卡导航，未答提醒，交卷成绩单 + 逐题解析
- 错题本：自动收录、一键重练、手动移出
- 题库：导入 JSON 题库（数组或 `{"questions":[...]}`，兼容 Muse 学习站备份），
  导出学习记录备份
- 深色模式、手机 / iPad 优先的底部导航

## 数据说明
学习记录存在 Supabase 的 `user_data` 表，每位用户一行 JSON
（attempts / exams / wrongIds / favorites / imported / settings）。
`schema.sql` 还附带可选的 `attempts` 明细表，当前前端未使用，不影响功能。
