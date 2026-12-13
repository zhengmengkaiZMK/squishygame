# Squishy

面向多语言用户的在线 3D 捏捏乐，默认使用英语。基于本地 TanStarter / mkfast-template 的 TanStack Start、React 19、Vite、Cloudflare Worker 和 D1。未启用的模板示例路由、演示站素材、部署工作流和旧浏览器测试放在 `starter/`，不对外提供。

## 本地运行

使用 Node.js 22.12+ 与 pnpm 10.30.3。macOS 上建议使用独立安装的 Node，部分应用自带的 Node 无法加载 Rolldown 原生模块。

```sh
pnpm install --frozen-lockfile
pnpm db:migrate:local
pnpm dev
```

首次打开 [本地首页](http://localhost:3001/) 或饺子页时，默认使用慢捏（Slow press）。手动切换捏法后，两个页面都会记住你的选择。测试链接可临时指定模式。

- [Classic](http://localhost:3001/?mode=classic) 按住约 1.6 秒捏碎，拖动拉伸整只玩具，松开回弹。
- [Slow press](http://localhost:3001/?mode=slow) 按住局部逐渐压深，拖动时沿路径留下凹痕。换位置继续揉捏，累计形变达到 100% 会自动碎开重组。停止按压后约 1.35 秒开始逐渐复原，也可以点进度条旁的复原按钮。键盘聚焦玩具后可按住空格，搭配方向键移动。
- 选择 360° 后拖动玩具，左右可连续旋转，上下可调整俯仰，Reset view 回正，Done 返回捏玩。也支持方向键旋转与 Home 回正。One hand 保留原捏法，Two hands 用一对模拟的 3D 手从两侧挤压。旋转和双手需要 WebGL 2。
- 两种模式均支持触屏。右上角喇叭控制声音。16 款音效按假定的材质用 Web Audio 实时合成。手感、回弹时长和声音参数在 `src/squishy/materials.ts` 内调整。WebGL 2 不可用时使用平面预览。

## 语言切换

页头可选英语、简体中文、葡萄牙语、日语、西班牙语和法语。英文使用根路径，其他语言分别使用 `/zh/`、`/pt/`、`/ja/`、`/es/` 和 `/fr/`。切换时保留当前路径、查询参数和锚点，回到首页时按 Paraglide Cookie 恢复语言。公开页面提供本地化的标题、结构化数据、canonical、hreflang 和站点地图。

应用界面译文位于 `src/squishy/translations/`，用英文原文作键，动态参数使用 `{0}` 等占位符。客户端和服务端按语言加载。日语已在模板的 Paraglide 配置中登记。站点设置里手动填写的商店和博客简介为全站共享原文，留空时显示各语言默认简介。

D1 迁移 `0013_blog_languages.sql` 为 3 篇初始文章新增 15 篇译文，跳过已有的同语言同 slug 记录。发布时需要将迁移应用到目标 D1。管理后台可用同一 slug 配合不同语言维护译文，缺少译文时页面显示英文文章。站点地图仅收录有对应正文的版本。

## 博客、实物商店与账号

- [实物商店](http://localhost:3001/shop) 展示 12 款来自 TabaSquishy 与 Funny Squishy 的商品。商品资料在 `src/squishy/products.ts`，缩略图在 `public/shop/`。商品链接直达商家，价格库存以商家页面为准。正式商用前确认商家图片的使用授权。
- [博客](http://localhost:3001/blog) 由 D1 中已发布的文章按语言生成。迁移 `0009_squishy_club.sql` 写入 3 篇可编辑的起始文章，并为账号建立收藏表。
- 通过 [注册](http://localhost:3001/auth/register) 和 [登录](http://localhost:3001/auth/login) 使用 Better Auth。[个人中心](http://localhost:3001/dashboard) 管理实物收藏、头像、昵称与密码。Advent 维持原有的浏览器和私密链接访问方式。
- 本机开发时，在 `.env.local` 中设置 `VITE_BASE_URL=http://localhost:3001` 和独立随机的 `BETTER_AUTH_SECRET`。只有本地开发且未配置 `MAIL_FROM` 时才自动验证邮箱。
- [管理后台](http://localhost:3001/admin/posts) 需要管理员角色。已注册的本地账号可通过 `pnpm db:admin:local 你的邮箱` 授予权限。生产环境管理员需要独立设置。后台沿用模板的博客管理组件和 API，支持 Markdown、草稿、发布、封面与删除。用户管理支持搜索、封禁、解禁及角色管理。站点设置可编辑商店和博客简介。
- 生产环境使用独立的 `BETTER_AUTH_SECRET`、`MAIL_FROM` 和邮件服务凭据。例如设置 `MAIL_PROVIDER=resend`、`RESEND_API_KEY` 与已经在邮件服务端验证的发件地址。邮箱验证和密码重置依赖邮件服务。启用可选的 Google 登录需要同时配置 `GOOGLE_CLIENT_ID`、`GOOGLE_CLIENT_SECRET`，回调路径为 `/api/auth/callback/google`。

## 稀有款与盲盒

- [Rarity guide](http://localhost:3001/#rarity) 按对应包装单次抽取概率从低到高展示 8 款、5 档稀有捏捏乐。预览不消耗次数。每个奖池有 1000 张中奖签，单款每抽概率为其签数除以 3000（包含空盒）。竹蒸笼有 Eclipse Bao 3 张、Sakura Bao 150 张、Royal Bao 847 张。圣诞礼盒有 Noel Belle 15 张、Holly Pudding 235 张、Nova Star 750 张。紫金宝箱有 Aurora Dragon 60 张、Prism Pony 940 张。签数在 `src/squishy/catalog.ts`，实际抽奖、概率展示和排序共享 `src/squishy/rarity.ts` 的计算。好友可在 Advent 直接指定任意稀有款，每件 9.90 美元。
- [Rare draw](http://localhost:3001/#draw) 每轮随机展示同一款包装的三个盒子，竹蒸笼、紫金宝箱和圣诞礼盒各有独立奖池。只有选中的包装打开。服务端随机判定，中奖率为 1/3。可能抽空或抽到重复款。奖品仅供账户收藏和游玩，无兑换、提现和转赠功能。
- 游客和注册用户共用首次免费机会。游客用签名的 HttpOnly Cookie 识别，清除 Cookie 或更换设备后无法认回未登录的游客身份。中奖后在原浏览器完成注册或登录，进入个人中心领取。已经使用过免费机会的账号不能再从另一台设备领取游客免费奖品。登录后的记录保存在 D1，可跨设备使用。
- 免费次数用完后，登录用户可以一次性购买 5 次（9.90 美元）、12 次（19.90 美元）或 30 次（39.90 美元）。不自动续费。价格由服务端指定。只有收到签名有效且金额、套餐、币种、订单和购买人一致的 Stripe 成功通知，才会计入可用次数。重复通知或返回成功页不会增加余额。未配置 Stripe 时禁用次数包支付，本地送礼演示不会发放次数。
- 发布时应用 `0012_rare_draw.sql`，复用下方 Advent 的 Stripe 凭据和 Webhook 路径。先在 Stripe 测试模式确认下单、到账、取消及重试。启用真实收款前核对 [Stripe 业务限制](https://stripe.com/legal/restricted-businesses) 和运营地区规则。

## 本地体验送礼

1. 点击 **Create Advent**，填写昵称、选择首日，创建 12 天、12 扇门的日历（既有日历保留原来的 24 扇门）。第一扇门在所选日期本地零点解锁，之后每隔 24 小时解锁一扇。
2. **Copy link** 得到朋友链接。在同一台电脑另开无痕窗口，粘贴此链接，选第一扇门、玩具、署名与留言。开发环境使用 localhost 或 127.0.0.1 且未配置 Stripe 时，**Send demo gift** 只写入本地 D1。
3. 回到创建者窗口，点刷新图标或等待日历自动刷新，点已解锁的礼物即可拆开和游玩。已拆的礼物可重复打开。
4. 创建者身份保存在当前浏览器。**Copy private owner link** 用于跨设备恢复，请单独妥善保管。任何持有该私密链接的人都可以读留言。只有朋友链接适合公开分享。localhost 链接不能发给外网用户。

## 分享日历

- **My Advent** 中的 Copy link 复制原有好友链接。Messages 打开短信编辑器，Share 调用系统分享菜单，不支持时可复制邀请语。WhatsApp、X、Facebook、Threads 打开各自的编辑界面，由用户确认发送。
- **Story pic** 在浏览器内生成 1080 × 1920 的 PNG，包含日历名称、门的填充状态与短码。支持保存图片，在支持文件分享的设备上也能直接分享。不会导出礼物内容、私密留言或主人密钥。
- **Copy message** 生成不含可点击链接的短码邀请语，适合 Snapchat、TikTok 和 Instagram。好友可以在 [输入短码](http://localhost:3001/code) 页面或从 Create Advent、My Advent 中的 Enter a code 进入。短码只用于查找好友日历，不能恢复所有权。
- D1 迁移 `0011_advent_share_code.sql` 为旧日历回填固定的 12 位分享码。发布前需在目标 D1 应用迁移，并在正式 HTTPS 域名下分享。输入页使用 noindex，不加入站点地图。

## 代码与验证

- `src/squishy/model.ts` 生成八款普通和八款稀有玩具的曲面、表情和形变着色器。`scene.ts` 管理相机、光照和碎粒。`play.tsx` 处理触点、弹簧回弹和爆裂。`sound.ts` 用 Web Audio 实时合成声音。
- `node scripts/render-toys.mjs` 从同一批模型渲染 WebP 首帧和缩略图，需要 Playwright Chromium。
- `src/squishy/catalog.ts` 配置玩具与美元分价。`advent.server.ts` 处理权限、日期校验、Checkout 和签名回调。日历与订单金额迁移为 `0008_squishy.sql` 和 `0010_gift_amount.sql`。
- `pnpm lint`、`pnpm typecheck`、`pnpm test`、`pnpm e2e`、`pnpm e2e:production` 分别运行代码、类型、单元、开发浏览器和本地生产 Worker 检查。两个浏览器测试套件使用同一份隔离数据库，顺序运行。
- `pnpm build` 构建生产包。生产预览测试会按测试端口重建，因此正式发布前需用正式域名重新构建。

## 上线配置

临时站点使用 [squishy.zhengmengkai.workers.dev](https://squishy.zhengmengkai.workers.dev)，生产分支为 `main`。Workers Builds 的构建命令为 `pnpm run build:workers`，部署命令为 `pnpm exec wrangler deploy`。新迁移在对应功能上线前执行。生产密钥只放在 Worker Secrets 中。

正式域名为 [squishygame.org](https://squishygame.org)，在 `wrangler.jsonc` 的 `routes` 中作为自定义域名绑定到 Worker `squishy`，部署时自动创建 DNS 记录和证书。`build:workers` 默认把 `VITE_BASE_URL` 设为 `https://squishygame.org`；Workers Builds 的构建变量中不要再把它设为临时地址。临时地址 `squishy.zhengmengkai.workers.dev` 继续可用，用于已登记的支付和登录回调。

1. 生产 Worker `squishy` 通过 `DB` 绑定同名 D1 数据库，沿用该数据库和现有 `BETTER_AUTH_SECRET`。浏览器 Cookie 不会随域名迁移，用户需在新域名下重新登录，私密日历链接请提前保存。提交包含新迁移时，先用 `pnpm exec wrangler d1 migrations list squishy --remote` 确认待执行项，检查兼容性后运行 `pnpm db:migrate:remote`。GitHub 推送触发的构建不会自动执行迁移。
2. 站点地址由 `VITE_BASE_URL=https://squishygame.org` 决定，不要带路径。它决定 canonical、站点地图、JSON-LD 与支付返回地址。
3. 在 Worker Secrets 中配置 `STRIPE_SECRET_KEY` 和 `STRIPE_WEBHOOK_SECRET`。为 `https://你的正式域名/api/advent?webhook` 订阅 `checkout.session.completed` 和 `checkout.session.expired`。先用 Stripe 测试模式检查成功、取消和过期。普通款数字礼物每份 1.99 美元，稀有款每份 9.90 美元。仅签名和金额校验通过后交付，未支付订单会在收到过期通知后释放对应门。正式构建禁用本地模拟送礼。
4. 部署前确认域名、价格与支付配置。公开收录范围包含 `/`（squishy）、`/dumpling-squishy`（dumpling squishy）、`/shop`、`/blog` 及已发布文章。账号和管理页面不收录。检查 `/robots.txt`、`/sitemap.xml` 和 Cloudflare 爬虫访问配置，确保边缘规则不会拦截公开页面。两个游玩页服务端渲染可展开问答与同源 JSON-LD。日历使用 URL 片段，API 返回私有不可缓存的数据。
