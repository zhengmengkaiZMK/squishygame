/**
 * Site settings key registry.
 *
 * Each entry mirrors an environment variable name so that stored values can
 * be resolved as `DB override → process.env → ''` and, for server-side keys,
 * injected into `process.env` at request time.
 *
 * - `public: true`  → readable by unauthenticated clients (analytics/chat IDs
 *   that are already public in the page bundle). Never mark secrets public.
 * - `secret: true`  → rendered as a password field in the admin UI.
 * - `requiresRestart` → value is consumed from a module-level snapshot at
 *   Worker cold start, so changes only apply after a restart/redeploy.
 */
export type SettingType = 'text' | 'secret' | 'select' | 'json' | 'markdown';

export interface SettingDefinition {
  key: string;
  category: string;
  label: string;
  description?: string;
  type: SettingType;
  options?: Array<{ value: string; label: string }>;
  secret?: boolean;
  public?: boolean;
  requiresRestart?: boolean;
}

export const SETTING_CATEGORIES = [
  { id: 'site', label: '站点标识' },
  { id: 'social', label: '社交媒体链接' },
  { id: 'footer', label: '页脚链接' },
  { id: 'pricing', label: '定价方案' },
  { id: 'legal', label: '法律页面' },
  { id: 'analytics', label: '统计分析' },
  { id: 'chat', label: '在线客服' },
  { id: 'payment', label: '支付渠道' },
  { id: 'mail', label: '邮件发送' },
  { id: 'oauth', label: '第三方登录' },
  { id: 'payment-stripe', label: '支付 · Stripe' },
  { id: 'payment-creem', label: '支付 · Creem' },
  { id: 'payment-waffo', label: '支付 · Waffo' },
  { id: 'ai', label: 'AI 模型' },
  { id: 'notification', label: '通知推送' },
] as const;

export const SETTING_DEFINITIONS: SettingDefinition[] = [
  {
    key: 'SHOP_INTRO',
    category: 'site',
    label: 'Shop introduction',
    type: 'text',
    public: true,
  },
  {
    key: 'BLOG_INTRO',
    category: 'site',
    label: 'Blog introduction',
    type: 'text',
    public: true,
  },
  // ── 站点标识 ────────────────────────────────────────────────
  {
    key: 'SITE_NAME',
    category: 'site',
    label: '站点名称',
    description:
      '覆盖导航栏、页脚等前台界面显示的站点名（i18n 文案仍作为默认值）',
    type: 'text',
    public: true,
  },
  {
    key: 'SITE_LOGO_URL',
    category: 'site',
    label: '站点 Logo URL',
    description: '留空使用默认 /logo.png；可填公网 URL 或 /public 下的路径',
    type: 'text',
    public: true,
  },

  // ── 社交媒体链接 ────────────────────────────────────────────
  {
    key: 'SOCIAL_LINKS_JSON',
    category: 'social',
    label: '社交链接 JSON',
    description:
      '页脚社交图标。格式：[{"icon":"github|discord|twitter|youtube","title":"GitHub","href":"https://..."}]。留空使用 social-config.ts 默认值',
    type: 'json',
    public: true,
  },

  // ── 页脚链接 ────────────────────────────────────────────────
  {
    key: 'FOOTER_LINKS_JSON',
    category: 'footer',
    label: '页脚链接分组 JSON',
    description:
      '格式：[{"title":"产品","items":[{"title":"定价","href":"/pricing"}]}]。留空使用 footer-config.ts 默认值',
    type: 'json',
    public: true,
  },

  // ── 定价方案 ────────────────────────────────────────────────
  {
    key: 'PRICING_JSON',
    category: 'pricing',
    label: '定价方案 JSON',
    description:
      '覆盖 website.ts 中的定价计划（部分覆盖即可，未提到的计划沿用默认）。type: "subscription"(按月/年) 或 "one_time"(一次性)。示例见下方占位',
    type: 'json',
    public: true,
  },

  // ── 法律页面 ────────────────────────────────────────────────
  {
    key: 'LEGAL_PRIVACY_MD_ZH',
    category: 'legal',
    label: '隐私政策（中文）Markdown',
    description: '留空使用 content/pages/privacy.zh.md 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_PRIVACY_MD_EN',
    category: 'legal',
    label: '隐私政策（英文）Markdown',
    description: '留空使用 content/pages/privacy.md 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_PRIVACY_MD_ES',
    category: 'legal',
    label: '隐私政策（西班牙语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_PRIVACY_MD_FR',
    category: 'legal',
    label: '隐私政策（法语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_PRIVACY_MD_PT',
    category: 'legal',
    label: '隐私政策（葡萄牙语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_PRIVACY_MD_DE',
    category: 'legal',
    label: '隐私政策（德语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_PRIVACY_MD_IT',
    category: 'legal',
    label: '隐私政策（意大利语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_TERMS_MD_ZH',
    category: 'legal',
    label: '服务条款（中文）Markdown',
    description: '留空使用 content/pages/terms.zh.md 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_TERMS_MD_EN',
    category: 'legal',
    label: '服务条款（英文）Markdown',
    description: '留空使用 content/pages/terms.md 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_TERMS_MD_ES',
    category: 'legal',
    label: '服务条款（西班牙语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_TERMS_MD_FR',
    category: 'legal',
    label: '服务条款（法语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_TERMS_MD_PT',
    category: 'legal',
    label: '服务条款（葡萄牙语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_TERMS_MD_DE',
    category: 'legal',
    label: '服务条款（德语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_TERMS_MD_IT',
    category: 'legal',
    label: '服务条款（意大利语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_COOKIE_MD_ZH',
    category: 'legal',
    label: 'Cookie 政策（中文）Markdown',
    description: '留空使用 content/pages/cookie.zh.md 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_COOKIE_MD_EN',
    category: 'legal',
    label: 'Cookie 政策（英文）Markdown',
    description: '留空使用 content/pages/cookie.md 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_COOKIE_MD_ES',
    category: 'legal',
    label: 'Cookie 政策（西班牙语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_COOKIE_MD_FR',
    category: 'legal',
    label: 'Cookie 政策（法语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_COOKIE_MD_PT',
    category: 'legal',
    label: 'Cookie 政策（葡萄牙语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_COOKIE_MD_DE',
    category: 'legal',
    label: 'Cookie 政策（德语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  {
    key: 'LEGAL_COOKIE_MD_IT',
    category: 'legal',
    label: 'Cookie 政策（意大利语）Markdown',
    description: '留空使用 （暂无静态源文件，后台填写即可） 或回落其他语言',
    type: 'markdown',
    public: true,
  },

  // ── 统计分析（公开 ID，仅生产环境加载）────────────────────────
  {
    key: 'VITE_GOOGLE_ANALYTICS_ID',
    category: 'analytics',
    label: 'Google Analytics 衡量 ID',
    description: 'GA4 衡量 ID，形如 G-XXXXXXXXXX',
    type: 'text',
    public: true,
  },
  {
    key: 'VITE_CLARITY_PROJECT_ID',
    category: 'analytics',
    label: 'Microsoft Clarity 项目 ID',
    type: 'text',
    public: true,
  },
  {
    key: 'VITE_PLAUSIBLE_SCRIPT',
    category: 'analytics',
    label: 'Plausible 脚本地址',
    description: '例如 https://plausible.io/js/script.js',
    type: 'text',
    public: true,
  },
  {
    key: 'VITE_UMAMI_SCRIPT',
    category: 'analytics',
    label: 'Umami 脚本地址',
    type: 'text',
    public: true,
  },
  {
    key: 'VITE_UMAMI_WEBSITE_ID',
    category: 'analytics',
    label: 'Umami 网站 ID',
    type: 'text',
    public: true,
  },

  // ── 在线客服 ────────────────────────────────────────────────
  {
    key: 'VITE_CRISP_WEBSITE_ID',
    category: 'chat',
    label: 'Crisp 网站 ID',
    description: 'Crisp 后台 → Settings → Website ID',
    type: 'text',
    public: true,
  },

  // ── 支付渠道 ────────────────────────────────────────────────
  {
    key: 'PAYMENT_PROVIDER',
    category: 'payment',
    label: '默认支付渠道',
    description:
      '控制全站购买流程（Pass、盲盒、礼物、Studio）的结账通道，保存后即时生效。所选渠道未配置凭据或商品 ID 时自动回落到另一渠道',
    type: 'select',
    options: [
      { value: '', label: '默认（Waffo 优先）' },
      { value: 'waffo', label: 'Waffo' },
      { value: 'stripe', label: 'Stripe' },
    ],
  },

  // ── 邮件发送 ────────────────────────────────────────────────
  {
    key: 'MAIL_PROVIDER',
    category: 'mail',
    label: '邮件服务商',
    description: '为空时使用 website.ts 中的 mail.provider 配置',
    type: 'select',
    options: [
      { value: '', label: '跟随 website.ts 配置' },
      { value: 'cloudflare', label: 'Cloudflare Email Workers' },
      { value: 'resend', label: 'Resend' },
    ],
  },
  {
    key: 'RESEND_API_KEY',
    category: 'mail',
    label: 'Resend API Key',
    description: 'Resend 或 Newsletter(Resend) 共用',
    type: 'secret',
  },
  {
    key: 'CLOUDFLARE_ACCOUNT_ID',
    category: 'mail',
    label: 'Cloudflare Account ID',
    description: 'Cloudflare 邮件发送 / Workers AI REST / drizzle-kit 共用',
    type: 'text',
  },
  {
    key: 'CLOUDFLARE_API_TOKEN',
    category: 'mail',
    label: 'Cloudflare API Token',
    description: '需要 Email Send、Workers AI、D1 权限',
    type: 'secret',
  },

  // ── 第三方登录（模块级快照，重启后生效）─────────────────────
  {
    key: 'GOOGLE_CLIENT_ID',
    category: 'oauth',
    label: 'Google OAuth Client ID',
    type: 'text',
    requiresRestart: true,
  },
  {
    key: 'GOOGLE_CLIENT_SECRET',
    category: 'oauth',
    label: 'Google OAuth Client Secret',
    type: 'secret',
    requiresRestart: true,
  },

  // ── 支付 · Stripe ──────────────────────────────────────────
  {
    key: 'STRIPE_SECRET_KEY',
    category: 'payment-stripe',
    label: 'Stripe Secret Key',
    description: '形如 sk_live_... / sk_test_...',
    type: 'secret',
  },
  {
    key: 'STRIPE_WEBHOOK_SECRET',
    category: 'payment-stripe',
    label: 'Stripe Webhook 签名密钥',
    description: '形如 whsec_...',
    type: 'secret',
  },

  // ── 支付 · Creem ───────────────────────────────────────────
  {
    key: 'CREEM_API_KEY',
    category: 'payment-creem',
    label: 'Creem API Key',
    type: 'secret',
  },
  {
    key: 'CREEM_WEBHOOK_SECRET',
    category: 'payment-creem',
    label: 'Creem Webhook 签名密钥',
    type: 'secret',
  },
  {
    key: 'CREEM_DEBUG',
    category: 'payment-creem',
    label: 'Creem 沙箱模式',
    description: 'true 时走 test-api.creem.io 测试环境',
    type: 'select',
    options: [
      { value: '', label: '关闭' },
      { value: 'true', label: '开启（测试环境）' },
    ],
  },

  // ── 支付 · Waffo Pancake ───────────────────────────────────
  {
    key: 'WAFFO_MERCHANT_ID',
    category: 'payment-waffo',
    label: 'Waffo 商户 ID',
    type: 'text',
  },
  {
    key: 'WAFFO_PRIVATE_KEY',
    category: 'payment-waffo',
    label: 'Waffo RSA 私钥',
    type: 'secret',
  },
  {
    key: 'WAFFO_DEBUG',
    category: 'payment-waffo',
    label: 'Waffo 调试模式',
    description: '生产构建接受沙箱 webhook 事件，仅冒烟测试用',
    type: 'select',
    options: [
      { value: '', label: '关闭' },
      { value: 'true', label: '开启' },
    ],
  },
  // Waffo 商品 ID：先在 Waffo Pancake 后台为每个购买项建档（价格必须与
  // 描述一致，币种 USD），再把商品 ID 填到这里。缺一项即该购买项无法
  // 走 Waffo 结账（自动回落 Stripe）。
  {
    key: 'WAFFO_PRODUCT_PASS',
    category: 'payment-waffo',
    label: '商品 · Squishy Pass',
    description: '售价 $4.99。Waffo 后台商品 ID（PROD_...）',
    type: 'text',
  },
  {
    key: 'WAFFO_PRODUCT_PACK_5',
    category: 'payment-waffo',
    label: '商品 · 5 次盲盒包',
    description: '售价 $9.90。Waffo 后台商品 ID（PROD_...）',
    type: 'text',
  },
  {
    key: 'WAFFO_PRODUCT_PACK_12',
    category: 'payment-waffo',
    label: '商品 · 12 次盲盒包',
    description: '售价 $19.90。Waffo 后台商品 ID（PROD_...）',
    type: 'text',
  },
  {
    key: 'WAFFO_PRODUCT_PACK_30',
    category: 'payment-waffo',
    label: '商品 · 30 次盲盒包',
    description: '售价 $39.90。Waffo 后台商品 ID（PROD_...）',
    type: 'text',
  },
  {
    key: 'WAFFO_PRODUCT_GIFT_CLASSIC',
    category: 'payment-waffo',
    label: '商品 · 经典 Advent 礼物',
    description: '售价 $1.99。Waffo 后台商品 ID（PROD_...）',
    type: 'text',
  },
  {
    key: 'WAFFO_PRODUCT_GIFT_RARE',
    category: 'payment-waffo',
    label: '商品 · 稀有 Advent 礼物',
    description: '售价 $9.90。Waffo 后台商品 ID（PROD_...）',
    type: 'text',
  },
  {
    key: 'WAFFO_PRODUCT_STUDIO',
    category: 'payment-waffo',
    label: '商品 · Studio 3 次生成',
    description: '售价 $9.90。Waffo 后台商品 ID（PROD_...）',
    type: 'text',
  },

  // ── AI 模型 ────────────────────────────────────────────────
  {
    key: 'FAL_KEY',
    category: 'ai',
    label: 'fal.ai API Key',
    description: 'AI 图像生成 / 编辑（nano-banana、flux 等）',
    type: 'secret',
  },

  // ── 通知推送 ───────────────────────────────────────────────
  {
    key: 'DISCORD_WEBHOOK_URL',
    category: 'notification',
    label: 'Discord Webhook 地址',
    type: 'text',
  },
  {
    key: 'FEISHU_WEBHOOK_URL',
    category: 'notification',
    label: '飞书 Webhook 地址',
    type: 'text',
  },
];

/** Keys that may be fetched without authentication (public IDs only). */
export const PUBLIC_SETTING_KEYS = SETTING_DEFINITIONS.filter(
  (d) => d.public
).map((d) => d.key);

const ALLOWED_KEYS = new Set(SETTING_DEFINITIONS.map((d) => d.key));

export function isAllowedSettingKey(key: string): boolean {
  return ALLOWED_KEYS.has(key);
}

export function getSettingDefinition(
  key: string
): SettingDefinition | undefined {
  return SETTING_DEFINITIONS.find((d) => d.key === key);
}
