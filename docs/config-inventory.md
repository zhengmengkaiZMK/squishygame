# mkfast-template 可配置项清单

> 基于源码梳理（src/config/website.ts、src/env/*.ts、docs/env.md），2026-11-07

## 配置分三层

1. **环境变量** `.env.local`（本地）/ `.env.production` + `wrangler secret`（线上）
2. **网站总配置** `src/config/website.ts`（功能开关、provider 选择、定价）
3. **Cloudflare 资源绑定** `wrangler.jsonc`（D1 / R2 / KV）

## 一、支付（三选一）

- 开关：`VITE_PAYMENT_PROVIDER` = `stripe` | `creem` | `waffo` | `''`（空=关闭）
- Stripe：`STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`；价格 `VITE_STRIPE_PRICE_PRO_MONTHLY/YEARLY/LIFETIME`
- Creem：`CREEM_API_KEY`、`CREEM_WEBHOOK_SECRET`、`CREEM_DEBUG=true` 沙箱
- Waffo Pancake：`WAFFO_MERCHANT_ID`、`WAFFO_PRIVATE_KEY`、`WAFFO_DEBUG`
- 定价金额写死在 `website.ts` payment.price.plans（Pro $9.9/月、$99/年、Lifetime $199）

## 二、存储（Cloudflare R2）

- 无环境变量；在 `wrangler.jsonc` 配 `r2_buckets` binding `BUCKET`
- `websiteConfig.storage`：enable、maxFileSize（默认10MB）、allowedTypes、userFilesFolder

## 三、AI / 模型接入

- **Cloudflare Workers AI**（内置）：`src/config/ai-models.ts` 配模型 ID（gemma 翻译摘要、flux 出图、m2m100 翻译、deepgram TTS）；REST 调用需 `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN`
- **fal.ai**（图像生成/编辑）：`FAL_KEY`；模型列表在 ai-models.ts
- 无 OpenAI/Anthropic 通用对话 key 的开箱配置，需自行扩展

## 四、广告 & 联盟营销

- **代码库中完全没有**，属未内置功能，需二次开发

## 五、客服（Crisp Chat）

- `VITE_CRISP_WEBSITE_ID`，设置后浏览器空闲时自动加载 Crisp SDK（仅生产环境生效）

## 六、分析统计（四选可多）

- GA4：`VITE_GOOGLE_ANALYTICS_ID`（G-开头）
- Microsoft Clarity：`VITE_CLARITY_PROJECT_ID`
- Plausible：`VITE_PLAUSIBLE_SCRIPT`
- Umami：`VITE_UMAMI_SCRIPT` + `VITE_UMAMI_WEBSITE_ID`
- 全部仅 PROD 渲染，本地 dev 不加载

## 七、邮件（发信 provider 二选一）

- `websiteConfig.mail.provider`：`'cloudflare'`（默认，Email Workers，需 CF_ACCOUNT_ID/API_TOKEN）或 `'resend'`（`RESEND_API_KEY`）
- 发件人地址在 website.ts `mail.fromEmail`

## 八、Newsletter 订阅（三选一）

- `websiteConfig.newsletter.provider`：`resend` / `beehiiv`（BEEHIIV_API_KEY+PUBLICATION_ID）/ `mailcheap`（MAILCHEAP_API_KEY+NEWSLETTER_ID）
- `autoSubscribeAfterSignUp` 控制注册后自动订阅

## 九、认证（Better Auth）

- **Google 登录**：`GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET`，website.ts `enableGoogleLogin: true`
- **GitHub 登录：不支持**（代码里无 github provider），需自行加
- 邮箱密码登录：`enableCredentialLogin: true`；会话7天
- `BETTER_AUTH_SECRET`（线上必须设强随机值）

## 十、通知（Discord/飞书 Webhook）

- `DISCORD_WEBHOOK_URL` / `FEISHU_WEBHOOK_URL`，website.ts notification.provider 选

## 十一、缓存（KV）

- `wrangler.jsonc` binding `CACHE`，website.ts cache.enable/provider:'kv'

## 十二、其他

- 站点名/SEO 文案：多语言文件 `project.inlang/messages/{en,zh}.json`
- 导航/侧边栏/页脚/社交链接：`src/config/navbar-config.ts` 等
- 博客文章：`content/` 目录 Markdown
- 域名：`VITE_BASE_URL`

## 本地能直接测的

R2/D1/KV 全走 wrangler 本地模拟；邮件发不出去（无 Resend key）但验证状态可手改数据库；GA4/Crisp 等仅线上生效。
