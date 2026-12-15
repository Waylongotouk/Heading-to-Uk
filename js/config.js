// ============================================================
// Supabase 配置：把下面两个占位符换成你自己项目的值。
// 获取位置：Supabase 控制台 → 你的项目 → Settings → API
//   SUPABASE_URL      = Project URL（形如 https://xxxx.supabase.co）
//   SUPABASE_ANON_KEY = anon / public key（publishable key）
//
// 注意：anon key 本来就是设计为可以公开放在前端的，它受数据库
// RLS（行级安全）策略保护，用户只能读写自己的数据。
// 千万不要把 service_role key 放到这里！
// 如果不填（保留占位符），网站自动进入本地模式：账号和记录
// 只保存在当前浏览器 localStorage，换设备不同步。
// ============================================================
window.SUPABASE_URL = "YOUR_SUPABASE_URL";
window.SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
