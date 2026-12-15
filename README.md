# 学习网站（GitHub Pages + Supabase 版）

带账号密码、按账号保存学习记录的独立刷题网站。纯静态前端，无构建步骤：
GitHub Pages 托管页面，Supabase 做登录（Auth）和数据库。

## Academic 2028

从底部「雅思」进入四科学习中心。原有 Java Web 54 题和雅思混合散题 20 题仍从「练习」进入。完整计数、改编、版权、版本及 ZYZ 调研见 [SOURCES.md](SOURCES.md)。

- 阅读 28 篇 370 题。单篇 20 分钟可关闭。整卷 60 分钟，随机 P1/P2 搭配达尔文 P3，或选择五套固定卷。专项可按阶段和题型筛选。宽屏分栏，窄屏切换，支持关键词标记、划线、错因和重练。
- 听力三套各 40 题，四段连续播放后留 2 分钟检查。语料时长约 9、18、10 分钟，短于实考。连考不提供播放器控件，不能阻止系统级媒体操作。第一套有逐句循环和听写。开放卷部分依赖外网。
- 写作支持计时、词数、草稿及带语法和表达记录的习作历史。两道代表题各有两篇示意范文。口语支持 Part 1–3、11 分钟三段训练及本机录音，须 HTTPS 或 localhost 和麦克风许可。录音离开页面前下载。写说采用自查清单，无自动打分。
- 报告按本地日历和周一统计已提交训练用时，含答题期间离开的时间。目标 6.5、7、7.5。趋势为听读正确率及写说时长。单篇估算与整卷参考分不能替代官方成绩。
- 新增 JSON 按需加载。Supabase 仍使用 user_data，保留原字段，无迁移。新增 academic 字段记录目标、训练、重练、历史与草稿。整行写入按 updated_at 乐观并发控制，冲突暂停同步。出现警告时先导出备份。JSON 题目导入不等于恢复账号。旧客户端仍可能整行写入，上线时应关闭旧标签页。浏览器本地模式只用于试用，不适合共享设备，无法提供服务端隔离。

### 同步和测试

Python 3.10+、Node 20+，从仓库根目录运行。线上无需构建。

```sh
python scripts/sync.py                  # 离线结构检查
python scripts/sync.py --refresh        # 固定提交的 CC 数据与实时官方链接
python scripts/sync.py --html page.html # 官方样题页本地快照
node tests/storage.mjs                  # 模拟云端读写与冲突
python -m http.server 8753 --bind 127.0.0.1
# 另一终端，需 Python Playwright 及 Chromium 或对应 WebKit
python tests/browser.py
WEBKIT=1 python tests/browser.py
```

升级上游版本须先复核内容许可、原文件及哈希，更新 scripts/upstream.json、P3 笔记和界面署名，审查生成差异再提交。新版本不会自动发布。编辑语料后可用带 Flite 的 FFmpeg 运行 python scripts/audio.py 和 python scripts/voices.py 重新生成本地音频。测试使用本机拦截与模拟服务，不验证生产 RLS。正式上线前应在独立测试项目用两个账号核验 RLS 和多设备冲突，再在 iOS 真机检查手势、录音和播放器。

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
（含 attempts / exams / wrongIds / favorites / imported / settings / academic 等）。
`schema.sql` 还附带可选的 `attempts` 明细表，当前前端未使用，不影响功能。
