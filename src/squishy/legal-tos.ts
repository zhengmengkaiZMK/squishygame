import type { LegalDoc } from './legal';

export const tosDocs = {
  en: {
    title: 'Terms of Service',
    updated: 'Last updated: December 22, 2026',
    sections: [
      {
        h: '1. Acceptance of terms',
        p: [
          'Welcome to Squishy (squishygame.org, the “Service”), operated by an independent developer (“we”, “us”). By creating an account, making a purchase or using the Service in any way, you agree to these Terms of Service (“Terms”) and to our Privacy Policy. If you do not agree, please do not use the Service.',
          'We may update these Terms from time to time. Continuing to use the Service after an update takes effect means you accept the revised version.',
        ],
      },
      {
        h: '2. Service description',
        p: [
          'Squishy is an entertainment website where you can, free of charge or for a one-time payment:',
        ],
        li: [
          'Play 3D squishy toys directly in your browser (soft-body physics, sound effects, slow-squeeze modes).',
          'Draw rare toys from the mystery blind box. Free draws may be offered; extra draws are available as paid draw packs with published odds.',
          'Unlock all premium toys with the All-Access Pass, a one-time purchase.',
          'Create a personalized advent calendar, place digital gifts behind its doors and share it with friends. Gifts are purchased one by one through checkout.',
          'Use Squishy Studio to turn a photo into a 3D squishy toy. Studio purchases grant 3 generations.',
        ],
      },
      {
        h: '3. Accounts and eligibility',
        p: [
          'You can browse and play most toys without an account. An account (email and password, or Google sign-in) is required for blind-box records, purchases, advent calendars and the Studio.',
          'You must provide accurate information, keep your credentials confidential and are responsible for all activity under your account. The Service is not directed at children under 13; if the minimum age for digital consent in your country is higher (up to 16), you must meet it or have parental consent.',
          'One account per person. Do not share accounts or resell access.',
        ],
      },
      {
        h: '4. Payments, credits and refunds',
        p: [
          'Prices are shown at checkout and charged in USD by our payment processors (Stripe or Waffo). We never receive or store your full card number.',
          'Studio credits: each purchase grants 3 generations. A credit is consumed when a generation completes; if a generation fails technically, the credit is automatically returned. Unused credits remain valid while your account is active.',
          'Draw packs are consumed as used. The Pass is a one-time unlock valid for as long as we operate the Service. Advent gifts are one-time purchases; a gift becomes claimable by the recipient after payment and cannot be refunded once delivered or opened.',
          'Because all products are digital and delivered immediately, purchases are generally non-refundable, except: duplicate or erroneous charges (full refund); Studio credits entirely unused within 7 days of purchase (full refund); and any statutory withdrawal rights that apply in your country (e.g. EU/UK 14-day right of withdrawal), which are unaffected by these Terms.',
          'To request a refund or dispute a charge, email us first (see Contact) with your account email and transaction ID. We reply within 2 business days and process approved refunds to the original payment method within 5–10 business days. Please contact us before initiating a bank chargeback.',
        ],
      },
      {
        h: '5. Your content and acceptable use',
        p: [
          'You keep ownership of the photos you upload and of the toys generated from them. You grant us a limited, non-exclusive licence to process them solely to operate the Service (generation, storage, display in your shelf and, when you choose to share, public access through your share link or share code). Shared works can be viewed by anyone with the link or code.',
          'You agree NOT to upload or generate content in any of the following categories:',
        ],
        li: [
          'Sexual or pornographic content (NSFW), including any sexualized content involving minors.',
          'Child sexual abuse material (CSAM) or any content that endangers children — zero tolerance.',
          'Violence or gore, including content that glorifies, promotes or incites violence.',
          'Hate speech or harassment targeting individuals or groups.',
          'Deepfakes or impersonation of real people (including celebrities) used to mislead or created without their consent.',
          'Non-consensual intimate imagery (NCII): nudity, sexual content or “undressing” edits of any real person without their explicit consent.',
          'Content that infringes copyright, trademark or any other intellectual-property right, including recreations of protected characters or brands.',
          'Content that is illegal, malicious (malware, scraping tools) or deceptive, or that we otherwise reasonably consider harmful.',
          'You also agree not to circumvent payments, usage limits or security measures, create multiple accounts to abuse free draws or credits, resell or commercially exploit the Service, or interfere with its operation.',
          'We enforce these rules through the moderation and reporting process described in section 7: confirmed violations are removed and the responsible account is warned, restricted, suspended or closed.',
        ],
      },
      {
        h: '6. AI models and generation',
        p: [
          'The Studio uses the following third-party AI models: Google Nano Banana (image generation and editing) and Trellis 2 (image-to-3D), both accessed through the fal.ai platform. Your photo is sent to these models solely to generate your toy and is not used to train AI models.',
          'AI results vary and are probabilistic. We do not guarantee that a generated toy will match a specific appearance, and minor cosmetic imperfections do not count as a technical failure. A credit is returned only when a generation fails to produce a result at all.',
        ],
      },
      {
        h: '7. Reporting and content moderation',
        p: [
          'If you find generated content that violates section 5, report it by e-mail to 372509446@qq.com, our public reporting channel. To let us verify the report, please include: your name; your e-mail address; an image of the model in question; the approximate time it was generated; and clear evidence that the content was generated on this platform (for example a share link, share code or job identifier).',
          'We moderate content through a combination of automated checks (safety filtering of uploads and generation requests, plus the safety filters built into the AI providers) and human review of each report. After receiving a report we verify the evidence, locate the work and assess it against the prohibited-content rules in section 5. Confirmed violations are removed and the responsible account is warned, restricted, suspended or terminated as appropriate.',
          'For a report containing the required information, we aim to complete processing within 30 working days of receipt and will feed the outcome back to the reporter by e-mail. Reporter identities are treated confidentially; knowingly false or malicious reports may themselves be actioned.',
        ],
      },
      {
        h: '8. Disclaimers and limitation of liability',
        p: [
          'The Service is provided “as is” and “as available” without warranties of any kind. We may change, pause or discontinue features at any time.',
          'To the maximum extent permitted by law, we are not liable for indirect, incidental or consequential damages, and our total liability to you is limited to the amount you paid us in the 12 months before the claim. Nothing in these Terms limits liability that cannot be limited by law.',
        ],
      },
      {
        h: '9. Violations, suspension and termination',
        p: [
          'If you break these Terms or the law, or abuse the Service, we may warn you, limit features, suspend or terminate your account. Purchases and unused credits on an account terminated for violations are not refunded, except where the law requires otherwise.',
          'You may stop using the Service at any time and request account deletion by email (see Contact). If we ever discontinue the Service, we will give reasonable notice and, where feasible, refund unused paid credits proportionally.',
        ],
      },
      {
        h: '10. Changes to these terms',
        p: [
          'We may update these Terms. For material changes we will try to give at least 14 days’ notice on the site or by email before they take effect. The “last updated” date above always shows the current version.',
        ],
      },
      {
        h: '11. Governing law and disputes',
        p: [
          'These Terms are governed by the laws of the operator’s principal place of business, without prejudice to mandatory consumer-protection rules in your country of residence. If you have a dispute, please email us first and we will try to resolve it in good faith.',
        ],
      },
      {
        h: '12. Contact us',
        p: [
          'Questions about these Terms, billing or refunds: support@squishygame.org or 372509446@qq.com. We usually reply within one day.',
        ],
      },
    ],
  },
  zh: {
    title: '服务条款',
    updated: '最后更新：2026 年 12 月 22 日',
    sections: [
      {
        h: '1. 条款的接受',
        p: [
          '欢迎使用 Squishy（squishygame.org，以下简称“本服务”）。本服务由独立开发者运营（以下简称“我们”）。创建账号、完成购买或以任何方式使用本服务，即表示你同意本《服务条款》（“条款”）及我们的《隐私政策》。如不同意，请勿使用本服务。',
          '我们可能不时更新本条款。更新生效后你继续使用本服务，即视为接受修订后的版本。',
        ],
      },
      {
        h: '2. 服务说明',
        p: ['Squishy 是一个娱乐网站，你可以免费或通过一次性付费使用以下功能：'],
        li: [
          '在浏览器中直接游玩 3D 捏捏乐玩具（软体物理、音效、慢捏等玩法）。',
          '从神秘盲盒中抽取稀有玩具。我们可能提供免费抽取次数；额外次数可通过付费抽次包获得，抽取概率公开可查。',
          '通过“全站通行证”（一次性买断）解锁全部付费玩具。',
          '创建个性化的圣诞 advent 日历，把数字礼物放进日历格子并分享给朋友。礼物逐个通过结账购买。',
          '使用捏捏工坊（Squishy Studio）：上传一张照片，由 AI 生成专属 3D 捏捏乐。工坊按次收费，每次购买包含 3 次生成。',
        ],
      },
      {
        h: '3. 账号注册与资格',
        p: [
          '无需账号即可试玩大部分玩具。使用盲盒记录、购买、圣诞日历和工坊功能需要注册账号（邮箱+密码，或 Google 登录）。',
          '你需要提供真实信息，妥善保管登录凭据，并对账号下的全部操作负责。本服务不面向 13 岁以下儿童；若你所在国家/地区的数字同意年龄更高（最高 16 岁），你必须达到该年龄或取得监护人同意。',
          '每人限一个账号。不得共享账号或转售访问权限。',
        ],
      },
      {
        h: '4. 收费、次数与退款规则',
        p: [
          '价格以结账页展示为准，以美元计价，由我们的支付服务商（Stripe 或 Waffo）处理扣款。我们不会收到或存储你的完整银行卡号。',
          '工坊生成次数：每次购买包含 3 次生成。生成成功即消耗一次；如生成因技术原因失败，次数会自动退回。未使用的次数在账号存续期间一直有效。',
          '抽次包按使用消耗。通行证为一次性买断，在本服务运营期间持续有效。圣诞日历礼物为一次性购买；付款后礼物即可被收件人领取，一经送达或打开不支持退款。',
          '所有商品均为即时交付的数字内容，因此购买原则上不予退款，但以下情形除外：重复扣款或计费错误（全额退款）；工坊次数购买后 7 天内完全未使用（全额退款）；以及你所在国家法律赋予的法定撤销权（如欧盟/英国 14 天冷静期），该等权利不因本条款受影响。',
          '申请退款或对扣款有异议时，请先通过电子邮件联系我们（见“联系我们”），并提供账号邮箱与交易 ID。我们会在 2 个工作日内回复，批准的退款将在 5–10 个工作日内原路退回。发起银行拒付前请先联系我们。',
        ],
      },
      {
        h: '5. 用户内容与行为规范',
        p: [
          '你上传的照片及由其生成的玩具归你所有。你授予我们一项有限的、非独占的许可，仅用于运营本服务（生成、存储、在你的作品架中展示，以及在你选择分享时通过分享链接或分享码提供公开访问）。被分享的作品可通过链接或分享码被任何人查看。',
          '你同意不上传、不生成下列任何类别的违规内容：',
        ],
        li: [
          '色情或其他性内容（NSFW），包括任何涉及未成年人的性化内容。',
          '儿童性虐待材料（CSAM）或任何危害儿童的内容——零容忍。',
          '暴力或血腥内容，包括美化、宣扬或煽动暴力的内容。',
          '针对个人或群体的仇恨言论或骚扰内容。',
          '用于误导或未经本人同意的深度伪造（Deepfake）或冒充真实人物（包括公众人物）的内容。',
          '非自愿私密影像（NCII）：未经本人明确同意，生成任何真实人物的裸露、性内容或“一键脱衣”类修改图。',
          '侵犯版权、商标或其他知识产权的内容，包括对受保护角色或品牌的再创作。',
          '违法内容，以及恶意（恶意软件、爬虫工具）、欺骗性或我们合理认为有害的其他内容。',
          '你还同意：不规避支付、次数限制或安全措施；不注册多个账号滥用免费次数或赠送次数；不转售或将本服务用于商业牟利；不干扰本服务的正常运行。',
          '我们通过第 7 节所述的审核与举报机制执行上述规则：确认违规的内容将被删除，相关账号将被警告、限制、暂停或封禁。',
        ],
      },
      {
        h: '6. AI 模型与生成',
        p: [
          '工坊使用以下第三方 AI 模型：Google Nano Banana（图像生成与编辑）与 Trellis 2（图生 3D 模型），均通过 fal.ai 平台调用。你的照片仅用于生成你的玩具，不会被用于训练 AI 模型。',
          'AI 生成结果具有随机性。我们不保证生成的玩具与特定外观一致，轻微的外观瑕疵不属于技术故障；仅当生成完全未能产出结果时才会退回次数。',
        ],
      },
      {
        h: '7. 举报渠道与内容审核',
        p: [
          '如发现违反第 5 节的生成内容，请通过公示举报邮箱 372509446@qq.com 举报。为便于核查，请提交：举报人名称；举报人邮箱；涉事模型图片；大致生成时间；以及能明确证明该内容在本平台生成的证据（如分享链接、分享码或任务标识）。',
          '平台采用「自动检查 + 人工审核」相结合的审核机制：上传与生成请求经过安全过滤，AI 服务商内置的安全过滤同样生效；收到举报后由人工核查——核验证据、定位对应作品，并对照第 5 节的禁止内容规则进行评估。确认违规的内容将被删除，并视情节对相关账号作出警告、限制、暂停或封禁处理。',
          '对包含上述完整信息的举报，我们将在收到后 30 个工作日内完成核查与处理，并通过电子邮件向举报人反馈处理结果。举报人身份严格保密；恶意捏造的虚假举报本身也可能被处理。',
        ],
      },
      {
        h: '8. 免责声明与责任上限',
        p: [
          '本服务按“现状”和“可用”状态提供，不作任何形式的保证。我们可能随时变更、暂停或终止部分功能。',
          '在法律允许的最大范围内，我们对间接、附带或后果性损失不承担责任；我们对你的累计赔偿责任以你在索赔发生前 12 个月内实际支付的金额为上限。本条款不排除法律不能排除的责任。',
        ],
      },
      {
        h: '9. 违约处理与账号终止',
        p: [
          '如你违反本条款或法律、或滥用本服务，我们可对你予以警告、限制功能、暂停或终止账号。因违规被终止的账号，其购买内容与未使用次数不予退还，法律另有要求的除外。',
          '你可以随时停止使用本服务，并通过电子邮件申请删除账号（见“联系我们”）。如我们未来终止运营本服务，将提前合理通知，并尽可能按比例退还未使用的付费次数。',
        ],
      },
      {
        h: '10. 条款的变更',
        p: [
          '我们可能更新本条款。对于重大变更，我们会尽量在生效前至少 14 天通过网站公告或邮件通知。页面顶部的“最后更新”日期始终显示当前版本。',
        ],
      },
      {
        h: '11. 适用法律与争议解决',
        p: [
          '本条款受运营者主要经营地法律管辖，且不影响你居住国强制性消费者保护规则的适用。如发生争议，请先通过电子邮件联系我们，我们将本着诚意协商解决。',
        ],
      },
      {
        h: '12. 联系我们',
        p: [
          '有关本条款、账单或退款的问题，请联系：support@squishygame.org 或 372509446@qq.com。我们通常会在一天内回复。',
        ],
      },
    ],
  },
  ja: {
    title: '利用規約',
    updated: '最終更新日：2026 年 12 月 22 日',
    sections: [
      {
        h: '1. 規約への同意',
        p: [
          'Squishy（squishygame.org、以下「本サービス」）へようこそ。本サービスは個人開発者（以下「当社」）が運営します。アカウントの作成、購入、または本サービスの利用により、本利用規約（「本規約」）およびプライバシーポリシーに同意したものとみなされます。同意できない場合は、本サービスをご利用いただけません。',
          '当社は本規約を随時更新することがあります。更新後も本サービスを利用し続けた場合、改訂版に同意したものとみなされます。',
        ],
      },
      {
        h: '2. サービスの内容',
        p: [
          'Squishy は、無料または都度課金で以下を提供するエンターテインメントサイトです。',
        ],
        li: [
          'ブラウザ上で直接遊べる 3D スクイーズトイ（柔体物理演算、効果音、スローモードなど）。',
          'ミステリーブラインドボックスからのレアトイ抽選。無料抽選回数が提供されることがあり、追加回数は公開された確率付きの有料抽選パックで購入できます。',
          '買い切りのオールアクセスパスで、プレミアムトイをすべて解放。',
          'アドベントカレンダーの作成。デジタルギフトをカレンダーの扉に設定し、友人と共有できます。ギフトは決済ページから都度購入されます。',
          'スクイーズスタジオ：写真をアップロードすると AI が 3D スクイーズトイを生成。購入 1 回につき生成 3 回分。',
        ],
      },
      {
        h: '3. アカウントと利用資格',
        p: [
          'ほとんどのトイはアカウントなしで試遊できます。ブラインドボックスの記録、購入、アドベントカレンダー、スタジオの利用にはアカウント（メールアドレスとパスワード、または Google ログイン）が必要です。',
          '正確な情報を登録し、認証情報を厳重に管理し、アカウント下のすべての操作に責任を負います。本サービスは 13 歳未満の児童を対象としていません。お住まいの国のデジタル同意年齢がそれより高い場合（最大 16 歳）、その年齢に達しているか保護者の同意が必要です。',
          'アカウントは 1 人 1 つに限ります。アカウントの共有やアクセス権の転売は禁止です。',
        ],
      },
      {
        h: '4. 課金、回数および返金',
        p: [
          '価格は決済画面に表示され、米ドルで決済されます。決済は当社の決済代行業者（Stripe または Waffo）が処理し、当社がカード番号の全体を取得・保存することはありません。',
          'スタジオ生成回数：購入 1 回につき 3 回。生成が完了すると 1 回消費されます。技術的な故障で生成が失敗した場合、回数は自動的に返還されます。未使用の回数はアカウントが有効な間、失効しません。',
          '抽選パックは使用分だけ消費されます。パスは当社が本サービスを運営する限り有効な買い切りです。アドベントギフトは都度購入であり、支払後に受取人が受け取れる状態になった時点で、配送または開封後の返金はできません。',
          'すべての商品は即時提供のデジタルコンテンツのため、原則として返金対象外です。ただし、重複請求・誤請求（全額返金）、スタジオ回数購入後 7 日以内の未使用（全額返金）、およびお住まいの国の法定解約権（例：EU/UK の 14 日間クーリングオフ）は、本規約によっても影響を受けません。',
          '返金や請求への異議は、まずメールでご連絡ください（「お問い合わせ」参照）。アカウントのメールアドレスと取引 ID をお知らせください。2 営業日以内に返信し、承認された返金は 5〜10 営業日で元の決済手段に返金します。銀行へのチャージバック前に必ずご連絡ください。',
        ],
      },
      {
        h: '5. ユーザーコンテンツと禁止事項',
        p: [
          'アップロードした写真とそこから生成したトイの所有権はあなたにあります。当社は、本サービスの運営に必要な範囲（生成・保存・ギャラリー表示、および共有選択時の共有リンク・共有コード経由の公開アクセス）に限り、これらを処理する非独占的ライセンスを取得します。共有された作品は、リンクまたはコードを知る誰でも閲覧できます。',
          '以下のいずれかのカテゴリーに該当するコンテンツのアップロード・生成を禁止します。',
        ],
        li: [
          '性的・ポルノ的なコンテンツ（NSFW）。未成年者の性的描写を含む一切のコンテンツを含みます。',
          '児童性的虐待素材（CSAM）や児童の安全を脅かすあらゆるコンテンツは一切禁止（ゼロ・トレランス）です。',
          '暴力・グロテスクなコンテンツ。暴力を美化・助長・扇動するものを含みます。',
          '個人または集団に対するヘイトスピーチやハラスメント。',
          '実在の人物（セレブリティを含む）を誤導目的で、または同意なく合成するディープフェイクやなりすましコンテンツ。',
          '本人の明示的な同意のない親密な画像（NCII）：実在の人物の裸・性的コンテンツの生成や「服を脱がせる」ような加工。',
          '著作権・商標などの知的財産権を侵害するコンテンツ。保護されたキャラクターやブランドの再現を含みます。',
          '違法なコンテンツ、悪意のあるコンテンツ（マルウェア、スクレイピングツール）、欺瞞的なコンテンツ、その他有害と合理的に判断されるコンテンツ。',
          'また、決済・利用制限・セキュリティの回避、無料回数や付与回数を狙った複数アカウントの作成、本サービスの転売・商用利用、運営への妨害も禁止します。',
          'これらのルールは第 7 条のモデレーション・通報プロセスにより執行されます。違反が確認されたコンテンツは削除され、該当アカウントは警告・制限・停止・閉鎖の対象となります。',
        ],
      },
      {
        h: '6. AI モデルと生成',
        p: [
          'スタジオでは次の第三者 AI モデルを使用します：Google Nano Banana（画像生成・編集）と Trellis 2（画像から 3D への変換）。いずれも fal.ai プラットフォーム経由で呼び出します。写真はトイの生成のためだけに送信され、AI モデルの学習には使用されません。',
          'AI の結果は確率的で変動します。特定の見た目を保証するものではなく、軽微な外観の不備は技術的故障に該当しません。回数が返還されるのは、生成がまったく結果を生み出せなかった場合のみです。',
        ],
      },
      {
        h: '7. 報告チャネルとコンテンツ審査',
        p: [
          '第 5 節に違反する生成コンテンツを見つけた場合は、公開報告窓口である 372509446@qq.com までメールでご報告ください。確認のため、以下をご提出ください：報告者の氏名；報告者のメールアドレス；該当モデルの画像；おおよその生成時刻；および当プラットフォームで生成されたことの明確な証拠（共有リンク、共有コード、ジョブ識別子など）。',
          '当社は「自動チェック＋人工審査」を組み合わせた審査体制を運用しています：アップロードと生成リクエストには安全フィルタが適用され、AI 提供元の内蔵安全フィルタも機能します。報告受領後は担当者が証拠を確認し、該当作品を特定して、第 5 節の禁止事項と照らし合わせて評価します。違反が確認されたコンテンツは削除され、状況に応じて該当アカウントに警告・制限・停止・終了の処置を行います。',
          '必要情報を含む報告については、受領後 30 営業日以内に確認と対応を完了し、結果をメールで報告者にフィードバックします。報告者の身元は厳守されます。悪意のある虚偽の報告は、それ自体が処理対象となる場合があります。',
        ],
      },
      {
        h: '8. 免責事項および責任制限',
        p: [
          '本サービスは「現状有姿」で提供され、いかなる保証も行いません。当社は機能をいつでも変更・停止・終了できます。',
          '法律で許容される最大限の範囲で、当社は間接損害・付随損害・結果的損害について責任を負わず、あなたに対する総責任は、請求前 12 か月間にあなたが当社に支払った金額を上限とします。法律により責任制限が認められない部分は制限されません。',
        ],
      },
      {
        h: '9. 違反時の対応とアカウント終了',
        p: [
          '本規約や法律に違反し、または本サービスを濫用した場合、当社は警告、機能制限、アカウントの停止・終了を行うことがあります。違反を理由に終了されたアカウントの購入内容や未使用回数は、法律で義務付けられている場合を除き返金されません。',
          'いつでも本サービスの利用を止め、メールでアカウント削除を申請できます（「お問い合わせ」参照）。当社が本サービスを終了する場合は、合理的な予告期間を設け、可能な範囲で未使用の有料回数を按分返金します。',
        ],
      },
      {
        h: '10. 規約の変更',
        p: [
          '当社は本規約を更新することがあります。重要な変更については、可能な限り効果前に 14 日以上サイト上またはメールで通知します。上部の「最終更新日」が常に最新のバージョンを示します。',
        ],
      },
      {
        h: '11. 準拠法と紛争解決',
        p: [
          '本規約は、運営者の主たる事業地の法律に準拠します。お住まいの国の強制的な消費者保護規定は影響を受けません。紛争が生じた場合は、まずメールでご連絡いただき、誠意をもって協議します。',
        ],
      },
      {
        h: '12. お問い合わせ',
        p: [
          '本規約、請求、返金に関するご質問：support@squishygame.org または 372509446@qq.com。通常 1 日以内に返信します。',
        ],
      },
    ],
  },
  es: {
    title: 'Términos del Servicio',
    updated: 'Última actualización: 22 de diciembre de 2026',
    sections: [
      {
        h: '1. Aceptación de los términos',
        p: [
          'Bienvenido a Squishy (squishygame.org, el “Servicio”), operado por un desarrollador independiente (“nosotros”). Al crear una cuenta, realizar una compra o usar el Servicio de cualquier forma, aceptas estos Términos del Servicio (“Términos”) y nuestra Política de Privacidad. Si no estás de acuerdo, no uses el Servicio.',
          'Podemos actualizar estos Términos periódicamente. Seguir usando el Servicio después de una actualización implica aceptar la versión revisada.',
        ],
      },
      {
        h: '2. Descripción del servicio',
        p: [
          'Squishy es un sitio de entretenimiento donde puedes, de forma gratuita o mediante pagos únicos:',
        ],
        li: [
          'Jugar con juguetes squishy 3D directamente en el navegador (física blanda, efectos de sonido, modo de apriete lento).',
          'Sortear juguetes raros en la caja ciega misteriosa. Puede haber sorteos gratuitos; los sorteos extra se compran en paquetes con probabilidades publicadas.',
          'Desbloquear todos los juguetes premium con el Pase de Acceso Total, una compra única.',
          'Crear un calendario de adviento personalizado, colocar regalos digitales tras sus puertas y compartirlo con amigos. Los regalos se compran uno a uno en el checkout.',
          'Usar el Squishy Studio: sube una foto y la IA genera un squishy 3D. Cada compra incluye 3 generaciones.',
        ],
      },
      {
        h: '3. Cuentas y elegibilidad',
        p: [
          'Puedes probar la mayoría de los juguetes sin cuenta. Se necesita una cuenta (correo y contraseña, o inicio de sesión con Google) para el registro del sorteo, las compras, los calendarios y el Studio.',
          'Debes facilitar información veraz, proteger tus credenciales y responder de toda actividad en tu cuenta. El Servicio no está dirigido a menores de 13 años; si la edad mínima de consentimiento digital de tu país es mayor (hasta 16), debes cumplirla o contar con consentimiento parental.',
          'Una cuenta por persona. No compartas cuentas ni revendas el acceso.',
        ],
      },
      {
        h: '4. Pagos, créditos y reembolsos',
        p: [
          'Los precios se muestran en el checkout y se cobran en USD por nuestros procesadores de pagos (Stripe o Waffo). Nunca recibimos ni almacenamos tu número completo de tarjeta.',
          'Créditos del Studio: cada compra incluye 3 generaciones. Se consume un crédito al completarse una generación; si una generación falla por motivos técnicos, el crédito se devuelve automáticamente. Los créditos no usados no caducan mientras la cuenta esté activa.',
          'Los paquetes de sorteos se consumen al usarse. El Pase es un desbloqueo único válido mientras operemos el Servicio. Los regalos de adviento son compras únicas; tras el pago el destinatario puede reclamarlos y no admiten reembolso una vez entregados o abiertos.',
          'Al tratarse de productos digitales de entrega inmediata, las compras en general no son reembolsables, salvo: cargos duplicados o erróneos (reembolso total); créditos del Studio sin usar dentro de los 7 días tras la compra (reembolso total); y los derechos de desistimiento legales de tu país (p. ej., 14 días en la UE/Reino Unido), que no quedan afectados por estos Términos.',
          'Para solicitar un reembolso o disputar un cargo, escríbenos primero (ver Contacto) con tu correo de cuenta e ID de transacción. Respondemos en 2 días laborables y tramitamos los reembolsos aprobados al medio de pago original en 5–10 días laborables. Contáctanos antes de iniciar una disputa bancaria.',
        ],
      },
      {
        h: '5. Tu contenido y uso aceptable',
        p: [
          'Las fotos que subes y los juguetes generados a partir de ellas te pertenecen. Nos concedes una licencia limitada y no exclusiva para procesarlos únicamente para operar el Servicio (generación, almacenamiento, visualización en tu estantería y, si decides compartirlo, acceso público mediante tu enlace o código de compartir). Las obras compartidas pueden ser vistas por cualquiera con el enlace o código.',
          'Aceptas NO subir ni generar contenido de ninguna de las siguientes categorías:',
        ],
        li: [
          'Contenido sexual o pornográfico (NSFW), incluido cualquier contenido sexualizado de menores.',
          'Material de abuso sexual infantil (CSAM) o cualquier contenido que ponga en peligro a menores: tolerancia cero.',
          'Violencia o gore, incluido el contenido que glorifica, promueve o incita a la violencia.',
          'Discursos de odio o acoso contra personas o grupos.',
          'Deepfakes o suplantación de personas reales (incluidas celebridades) para engañar o sin su consentimiento.',
          'Imágenes íntimas sin consentimiento (NCII): desnudos, contenido sexual o ediciones de “desvestir” de cualquier persona real sin su consentimiento explícito.',
          'Contenido que infrinja derechos de autor, marcas registradas u otros derechos de propiedad intelectual, incluidas recreaciones de personajes o marcas protegidas.',
          'Contenido ilegal, malintencionado (malware, herramientas de scraping) o engañoso, o cualquier otro contenido que consideremos razonablemente dañino.',
          'También aceptas no eludir pagos, límites de uso o medidas de seguridad, no crear varias cuentas para abusar de sorteos o créditos gratuitos, no revender ni explotar comercialmente el Servicio, ni interferir en su funcionamiento.',
          'Aplicamos estas normas mediante el proceso de moderación y denuncia descrito en la sección 7: los contenidos confirmados se eliminan y la cuenta responsable recibe una advertencia, una restricción, una suspensión o un cierre.',
        ],
      },
      {
        h: '6. Modelos de IA y generación',
        p: [
          'El Studio utiliza los siguientes modelos de IA de terceros: Google Nano Banana (generación y edición de imágenes) y Trellis 2 (imagen a 3D), ambos accesados a través de la plataforma fal.ai. Tu foto se envía a estos modelos únicamente para generar tu juguete y no se usa para entrenar modelos de IA.',
          'Los resultados de la IA son probabilísticos. No garantizamos una apariencia concreta, y las imperfecciones estéticas leves no constituyen un fallo técnico. El crédito solo se devuelve cuando una generación no produce ningún resultado.',
        ],
      },
      {
        h: '7. Canales de denuncia y moderación de contenidos',
        p: [
          'Si encuentras contenido generado que infrinja la sección 5, denúncialo por correo a 372509446@qq.com, nuestro canal público de denuncias. Para que podamos verificarlo, incluye: tu nombre; tu correo electrónico; una imagen del modelo en cuestión; la hora aproximada de generación; y evidencia clara de que el contenido fue generado en esta plataforma (por ejemplo, un enlace de compartir, código de compartir o identificador de trabajo).',
          'Aplicamos un mecanismo de moderación que combina revisiones automáticas (filtros de seguridad sobre las subidas y solicitudes de generación, además de los filtros integrados de los proveedores de IA) con revisión humana de cada denuncia. Tras recibirla, verificamos la evidencia, localizamos la obra y la evaluamos conforme a las normas de contenido prohibido de la sección 5. Las infracciones confirmadas se eliminan y la cuenta responsable recibe una advertencia, restricción, suspensión o cierre según corresponda.',
          'Nos proponemos completar la tramitación en un plazo de 30 días laborables desde la recepción de una denuncia con la información requerida, y comunicaremos el resultado al denunciante por correo electrónico. La identidad del denunciante se trata de forma confidencial; las denuncias falsas o maliciosas también pueden ser sancionadas.',
        ],
      },
      {
        h: '8. Exclusión de garantías y límite de responsabilidad',
        p: [
          'El Servicio se ofrece “tal cual” y “según disponibilidad”, sin garantías de ningún tipo. Podemos cambiar, pausar o descontinuar funciones en cualquier momento.',
          'En la máxima medida permitida por la ley, no respondemos de daños indirectos, incidentales o consecutivos, y nuestra responsabilidad total se limita al importe que nos hayas pagado en los 12 meses previos a la reclamación. Nada en estos Términos limita la responsabilidad que la ley no permita limitar.',
        ],
      },
      {
        h: '9. Incumplimientos, suspensión y terminación',
        p: [
          'Si incumples estos Términos o la ley, o abusas del Servicio, podemos avisarte, limitar funciones, suspender o cancelar tu cuenta. Las compras y créditos no usados de una cuenta cancelada por incumplimiento no se reembolsan, salvo obligación legal en contrario.',
          'Puedes dejar de usar el Servicio en cualquier momento y solicitar la eliminación de tu cuenta por correo (ver Contacto). Si algún día descontinuamos el Servicio, avisaremos con antelación razonable y, cuando sea viable, reembolsaremos proporcionalmente los créditos pagados no usados.',
        ],
      },
      {
        h: '10. Cambios en los términos',
        p: [
          'Podemos actualizar estos Términos. En cambios sustanciales intentaremos avisar con al menos 14 días de antelación en el sitio o por correo. La fecha de “última actualización” indica siempre la versión vigente.',
        ],
      },
      {
        h: '11. Ley aplicable y disputas',
        p: [
          'Estos Términos se rigen por las leyes del domicilio principal del operador, sin perjuicio de las normas imperativas de protección al consumidor de tu país de residencia. Si tienes una disputa, escríbenos primero e intentaremos resolverla de buena fe.',
        ],
      },
      {
        h: '12. Contacto',
        p: [
          'Preguntas sobre estos Términos, facturación o reembolsos: support@squishygame.org o 372509446@qq.com. Solemos responder en un día.',
        ],
      },
    ],
  },
  fr: {
    title: 'Conditions d’Utilisation',
    updated: 'Dernière mise à jour : 22 décembre 2026',
    sections: [
      {
        h: '1. Acceptation des conditions',
        p: [
          'Bienvenue sur Squishy (squishygame.org, le « Service »), exploité par un développeur indépendant (« nous »). En créant un compte, en effectuant un achat ou en utilisant le Service de quelque manière que ce soit, vous acceptez les présentes Conditions d’Utilisation (« Conditions ») ainsi que notre Politique de Confidentialité. Si vous n’êtes pas d’accord, veuillez ne pas utiliser le Service.',
          'Nous pouvons mettre à jour ces Conditions. Continuer à utiliser le Service après une mise à jour vaut acceptation de la version révisée.',
        ],
      },
      {
        h: '2. Description du service',
        p: [
          'Squishy est un site de divertissement où vous pouvez, gratuitement ou via des paiements uniques :',
        ],
        li: [
          'Jouer avec des jouets squishy 3D directement dans le navigateur (physique molle, effets sonores, mode de compression lente).',
          'Tirer des jouets rares de la boîte mystère. Des tirages gratuits peuvent être proposés ; les tirages supplémentaires s’achètent en packs aux probabilités publiées.',
          'Débloquer tous les jouets premium avec le Pass Accès Total, un achat unique.',
          'Créer un calendrier de l’Avent personnalisé, placer des cadeaux numériques derrière ses portes et le partager avec vos amis. Les cadeaux s’achètent un par un au moment du paiement.',
          'Utiliser le Squishy Studio : envoyez une photo et l’IA génère un squishy 3D. Chaque achat comprend 3 générations.',
        ],
      },
      {
        h: '3. Comptes et éligibilité',
        p: [
          'La plupart des jouets sont accessibles sans compte. Un compte (e-mail et mot de passe, ou connexion Google) est requis pour l’historique des tirages, les achats, les calendriers et le Studio.',
          'Vous devez fournir des informations exactes, garder vos identifiants secrets et répondre de toute activité sur votre compte. Le Service ne s’adresse pas aux enfants de moins de 13 ans ; si l’âge minimal de consentement numérique de votre pays est plus élevé (jusqu’à 16 ans), vous devez l’avoir atteint ou disposer d’un consentement parental.',
          'Un compte par personne. Ne partagez pas de comptes et ne revendez pas l’accès.',
        ],
      },
      {
        h: '4. Paiements, crédits et remboursements',
        p: [
          'Les prix sont indiqués au moment du paiement et facturés en USD par nos prestataires de paiement (Stripe ou Waffo). Nous ne recevons ni ne stockons jamais votre numéro de carte complet.',
          'Crédits du Studio : chaque achat comprend 3 générations. Un crédit est consommé lorsqu’une génération aboutit ; en cas d’échec technique, le crédit est automatiquement restitué. Les crédits non utilisés restent valables tant que votre compte est actif.',
          'Les packs de tirages sont consommés à l’usage. Le Pass est un déblocage unique valable tant que nous exploitons le Service. Les cadeaux de l’Avent sont des achats uniques ; après paiement, le destinataire peut les réclamer et ils ne sont pas remboursables une fois livrés ou ouverts.',
          'S’agissant de produits numériques à livraison immédiate, les achats ne sont en principe pas remboursables, sauf : double facturation ou erreur (remboursement intégral) ; crédits du Studio totalement inutilisés dans les 7 jours suivant l’achat (remboursement intégral) ; et tout droit de rétractation statutaire applicable dans votre pays (p. ex. 14 jours UE/Royaume-Uni), que ces Conditions ne sauraient affecter.',
          'Pour demander un remboursement ou contester un débit, écrivez-nous d’abord (voir Contact) avec votre e-mail de compte et l’ID de transaction. Nous répondons sous 2 jours ouvrés et traitons les remboursements approuvés vers le moyen de paiement d’origine sous 5 à 10 jours ouvrés. Contactez-nous avant d’engager un chargeback bancaire.',
        ],
      },
      {
        h: '5. Vos contenus et usage acceptable',
        p: [
          'Les photos que vous envoyez et les jouets générés à partir de celles-ci vous appartiennent. Vous nous accordez une licence limitée et non exclusive pour les traiter uniquement afin d’exploiter le Service (génération, stockage, affichage dans votre étagère et, si vous choisissez de partager, accès public via votre lien ou code de partage). Les œuvres partagées peuvent être consultées par toute personne disposant du lien ou du code.',
          'Vous acceptez de NE PAS téléverser ni générer de contenu relevant de l’une des catégories suivantes :',
        ],
        li: [
          'Contenus sexuels ou pornographiques (NSFW), y compris tout contenu sexualisé impliquant des mineurs.',
          'Matériel d’exploitation sexuelle infantile (CSAM) ou tout contenu mettant en danger des enfants — tolérance zéro.',
          'Violence ou gore, y compris les contenus qui glorifient, promeuvent ou incitent à la violence.',
          'Discours haineux ou harcèlement visant des personnes ou des groupes.',
          'Deepfakes ou usurpation de l’identité de personnes réelles (célébrités comprises) à des fins trompeuses ou sans leur consentement.',
          'Images intimes sans consentement (NCII) : nudités, contenus sexuels ou retouches de type « déshabillage » de toute personne réelle sans son consentement explicite.',
          'Contenus portant atteinte au droit d’auteur, aux marques ou à tout autre droit de propriété intellectuelle, y compris les recréations de personnages ou de marques protégés.',
          'Contenus illégaux, malveillants (logiciels malveillants, outils d’extraction) ou trompeurs, ou tout autre contenu raisonnablement jugé nuisible.',
          'Vous acceptez également de ne pas contourner les paiements, limites d’usage ou mesures de sécurité, de créer plusieurs comptes pour abuser des tirages ou crédits gratuits, de revendre ou d’exploiter commercialement le Service, ni d’en perturber le fonctionnement.',
          'Nous appliquons ces règles via le processus de modération et de signalement décrit à la section 7 : les violations confirmées sont supprimées et le compte concerné fait l’objet d’un avertissement, d’une restriction, d’une suspension ou d’une clôture.',
        ],
      },
      {
        h: '6. Modèles d’IA et génération',
        p: [
          'Le Studio utilise les modèles d’IA tiers suivants : Google Nano Banana (génération et édition d’images) et Trellis 2 (image vers 3D), tous deux via la plateforme fal.ai. Votre photo n’est envoyée à ces modèles que pour générer votre jouet et n’est pas utilisée pour entraîner des modèles d’IA.',
          'Les résultats de l’IA sont probabilistes. Nous ne garantissons pas une apparence précise, et les imperfections esthétiques mineures ne constituent pas un dysfonctionnement technique. Un crédit n’est restitué que lorsqu’une génération ne produit aucun résultat.',
        ],
      },
      {
        h: '7. Signalement et modération des contenus',
        p: [
          'Si vous découvrez un contenu généré qui enfreint la section 5, signalez-le par e-mail à 372509446@qq.com, notre canal public de signalement. Pour nous permettre de vérifier, veuillez fournir : votre nom ; votre adresse e-mail ; une image du modèle concerné ; l’heure approximative de génération ; et une preuve claire que le contenu a été généré sur cette plateforme (par exemple un lien de partage, un code de partage ou un identifiant de tâche).',
          'Nous appliquons un mécanisme de modération combinant contrôles automatiques (filtrage de sécurité des envois et des demandes de génération, ainsi que les filtres intégrés des fournisseurs d’IA) et examen humain de chaque signalement. Après réception, nous vérifions les preuves, localisons l’œuvre et l’évaluons au regard des contenus interdits de la section 5. Les violations confirmées sont supprimées et le compte responsable fait l’objet d’un avertissement, d’une restriction, d’une suspension ou d’une clôture selon le cas.',
          'Nous nous efforçons de traiter tout signalement complet dans un délai de 30 jours ouvrés après réception et de communiquer le résultat au signalant par e-mail. L’identité des signalants reste confidentielle ; les signalements faux ou malveillants peuvent eux-mêmes être sanctionnés.',
        ],
      },
      {
        h: '8. Exclusion de garanties et limitation de responsabilité',
        p: [
          'Le Service est fourni « en l’état » et « selon disponibilité », sans garantie d’aucune sorte. Nous pouvons modifier, suspendre ou arrêter des fonctionnalités à tout moment.',
          'Dans toute la mesure permise par la loi, nous ne répondons pas des dommages indirects, accessoires ou consécutifs, et notre responsabilité totale est limitée aux montants que vous nous avez versés au cours des 12 mois précédant la réclamation. Rien dans ces Conditions ne limite les responsabilités que la loi interdit de limiter.',
        ],
      },
      {
        h: '9. Infractions, suspension et résiliation',
        p: [
          'En cas de violation des présentes Conditions ou de la loi, ou d’abus du Service, nous pouvons vous avertir, restreindre des fonctionnalités, suspendre ou résilier votre compte. Les achats et crédits non utilisés d’un compte résilié pour infraction ne sont pas remboursés, sauf obligation légale contraire.',
          'Vous pouvez cesser d’utiliser le Service à tout moment et demander la suppression de votre compte par e-mail (voir Contact). Si nous devions un jour arrêter le Service, nous vous en informerions dans un délai raisonnable et, dans la mesure du possible, rembourserions au prorata les crédits payés non utilisés.',
        ],
      },
      {
        h: '10. Modification des conditions',
        p: [
          'Nous pouvons mettre à jour ces Conditions. Pour les changements substantiels, nous nous efforcerons de prévenir au moins 14 jours avant leur entrée en vigueur, sur le site ou par e-mail. La date de « dernière mise à jour » indique toujours la version en vigueur.',
        ],
      },
      {
        h: '11. Droit applicable et litiges',
        p: [
          'Les présentes Conditions sont régies par le droit du principal lieu d’activité de l’opérateur, sans préjudice des règles impératives de protection des consommateurs de votre pays de résidence. En cas de litige, écrivez-nous d’abord ; nous tenterons de le résoudre de bonne foi.',
        ],
      },
      {
        h: '12. Nous contacter',
        p: [
          'Questions sur ces Conditions, la facturation ou les remboursements : support@squishygame.org ou 372509446@qq.com. Nous répondons généralement sous un jour.',
        ],
      },
    ],
  },
  pt: {
    title: 'Termos de Serviço',
    updated: 'Última atualização: 22 de dezembro de 2026',
    sections: [
      {
        h: '1. Aceitação dos termos',
        p: [
          'Bem-vindo ao Squishy (squishygame.org, o “Serviço”), operado por um desenvolvedor independente (“nós”). Ao criar uma conta, fazer uma compra ou usar o Serviço de qualquer forma, você concorda com estes Termos de Serviço (“Termos”) e com a nossa Política de Privacidade. Se não concordar, não utilize o Serviço.',
          'Podemos atualizar estes Termos periodicamente. Continuar a usar o Serviço após uma atualização significa aceitar a versão revisada.',
        ],
      },
      {
        h: '2. Descrição do serviço',
        p: [
          'O Squishy é um site de entretenimento onde você pode, gratuitamente ou mediante pagamentos únicos:',
        ],
        li: [
          'Brincar com brinquedos squishy 3D direto no navegador (física macia, efeitos sonoros, modo de aperto lento).',
          'Sortear brinquedos raros na caixa-cega misteriosa. Podem haver sorteios grátis; sorteios extras são vendidos em pacotes com probabilidades publicadas.',
          'Desbloquear todos os brinquedos premium com o Passe de Acesso Total, uma compra única.',
          'Criar um calendário de advento personalizado, colocar presentes digitais atrás das portas e compartilhar com amigos. Os presentes são comprados um a um no checkout.',
          'Usar o Squishy Studio: envie uma foto e a IA gera um squishy 3D. Cada compra inclui 3 gerações.',
        ],
      },
      {
        h: '3. Contas e elegibilidade',
        p: [
          'Você pode experimentar a maioria dos brinquedos sem conta. Uma conta (e-mail e senha, ou login com Google) é necessária para o registro dos sorteios, compras, calendários e o Studio.',
          'Você deve fornecer informações verídicas, guardar suas credenciais e responder por toda atividade na sua conta. O Serviço não é direcionado a menores de 13 anos; se a idade mínima de consentimento digital do seu país for maior (até 16), você deve cumpri-la ou ter consentimento dos pais.',
          'Uma conta por pessoa. Não compartilhe contas nem revenda acesso.',
        ],
      },
      {
        h: '4. Pagamentos, créditos e reembolsos',
        p: [
          'Os preços são exibidos no checkout e cobrados em USD pelos nossos processadores de pagamentos (Stripe ou Waffo). Nunca recebemos nem armazenamos o número completo do seu cartão.',
          'Créditos do Studio: cada compra inclui 3 gerações. Um crédito é consumido quando uma geração é concluída; se uma geração falhar por motivo técnico, o crédito é devolvido automaticamente. Créditos não usados não expiram enquanto a conta estiver ativa.',
          'Pacotes de sorteios são consumidos conforme o uso. O Passe é um desbloqueio único válido enquanto operarmos o Serviço. Presentes de advento são compras únicas; após o pagamento o destinatário pode resgatá-los e não há reembolso após entrega ou abertura.',
          'Por serem produtos digitais de entrega imediata, as compras em geral não são reembolsáveis, exceto: cobranças duplicadas ou errôneas (reembolso integral); créditos do Studio totalmente não usados em até 7 dias após a compra (reembolso integral); e direitos legais de arrependimento do seu país (p. ex., 14 dias na UE/Reino Unido), que não são afetados por estes Termos.',
          'Para solicitar reembolso ou contestar uma cobrança, envie um e-mail primeiro (ver Contato) com o e-mail da conta e o ID da transação. Respondemos em 2 dias úteis e processamos reembolsos aprovados ao meio de pagamento original em 5–10 dias úteis. Fale conosco antes de abrir uma contestação bancária.',
        ],
      },
      {
        h: '5. Seu conteúdo e uso aceitável',
        p: [
          'As fotos que você envia e os brinquedos gerados a partir delas pertencem a você. Você nos concede uma licença limitada e não exclusiva para processá-los apenas para operar o Serviço (geração, armazenamento, exibição na sua estante e, se você optar por compartilhar, acesso público por meio do seu link ou código de compartilhamento). Obras compartilhadas podem ser vistas por qualquer pessoa com o link ou código.',
          'Você concorda em NÃO enviar nem gerar conteúdo de nenhuma das seguintes categorias:',
        ],
        li: [
          'Conteúdo sexual ou pornográfico (NSFW), incluindo qualquer conteúdo sexualizado envolvendo menores.',
          'Material de abuso sexual infantil (CSAM) ou qualquer conteúdo que coloque crianças em risco — tolerância zero.',
          'Violência ou gore, incluindo conteúdo que glorifica, promove ou incita à violência.',
          'Discurso de ódio ou assédio contra pessoas ou grupos.',
          'Deepfakes ou personificação de pessoas reais (incluindo celebridades) para enganar ou sem seu consentimento.',
          'Imagens íntimas sem consentimento (NCII): nudez, conteúdo sexual ou edições de “despir” de qualquer pessoa real sem seu consentimento explícito.',
          'Conteúdo que viole direitos autorais, marcas registradas ou outros direitos de propriedade intelectual, incluindo recriações de personagens ou marcas protegidas.',
          'Conteúdo ilegal, malicioso (malware, ferramentas de raspagem) ou enganoso, ou qualquer outro conteúdo que consideremos razoavelmente prejudicial.',
          'Você também concorda em não contornar pagamentos, limites de uso ou medidas de segurança, não criar várias contas para abusar de sorteios ou créditos grátis, não revender ou explorar comercialmente o Serviço, nem interferir no seu funcionamento.',
          'Aplicamos estas regras por meio do processo de moderação e denúncia descrito na seção 7: violações confirmadas são removidas e a conta responsável recebe aviso, restrição, suspensão ou encerramento.',
        ],
      },
      {
        h: '6. Modelos de IA e geração',
        p: [
          'O Studio usa os seguintes modelos de IA de terceiros: Google Nano Banana (geração e edição de imagens) e Trellis 2 (imagem para 3D), ambos acessados pela plataforma fal.ai. Sua foto é enviada a esses modelos apenas para gerar o seu brinquedo e não é usada para treinar modelos de IA.',
          'Resultados de IA são probabilísticos. Não garantimos uma aparência específica, e imperfeições estéticas leves não constituem falha técnica. O crédito só é devolvido quando uma geração não produz resultado algum.',
        ],
      },
      {
        h: '7. Canais de denúncia e moderação de conteúdo',
        p: [
          'Se encontrar conteúdo gerado que viole a seção 5, denuncie por e-mail para 372509446@qq.com, nosso canal público de denúncias. Para que possamos verificar, inclua: seu nome; seu e-mail; uma imagem do modelo em questão; o horário aproximado da geração; e evidência clara de que o conteúdo foi gerado nesta plataforma (por exemplo, um link de compartilhamento, código de compartilhamento ou identificador de tarefa).',
          'Aplicamos um mecanismo de moderação que combina verificações automáticas (filtragem de segurança dos envios e solicitações de geração, além dos filtros integrados dos provedores de IA) com revisão humana de cada denúncia. Após recebê-la, verificamos a evidência, localizamos a obra e a avaliamos conforme as regras de conteúdo proibido da seção 5. Violações confirmadas são removidas e a conta responsável recebe advertência, restrição, suspensão ou encerramento conforme o caso.',
          'Buscamos concluir a tramitação em até 30 dias úteis após o recebimento de uma denúncia com as informações exigidas e informaremos o resultado ao denunciante por e-mail. A identidade do denunciante é tratada com confidencialidade; denúncias falsas ou maliciosas também poderão ser sancionadas.',
        ],
      },
      {
        h: '8. Isenções e limite de responsabilidade',
        p: [
          'O Serviço é fornecido “no estado em que se encontra” e “conforme disponível”, sem garantias de qualquer tipo. Podemos alterar, pausar ou descontinuar recursos a qualquer momento.',
          'Na máxima extensão permitida por lei, não respondemos por danos indiretos, incidentais ou consequenciais, e nossa responsabilidade total é limitada ao valor que você nos pagou nos 12 meses anteriores à reclamação. Nada nestes Termos limita responsabilidades que a lei não permita limitar.',
        ],
      },
      {
        h: '9. Violações, suspensão e encerramento',
        p: [
          'Se você violar estes Termos ou a lei, ou abusar do Serviço, podemos advertir, restringir recursos, suspender ou encerrar sua conta. Compras e créditos não usados de uma conta encerrada por violação não são reembolsados, salvo obrigação legal em contrário.',
          'Você pode parar de usar o Serviço a qualquer momento e solicitar a exclusão da conta por e-mail (ver Contato). Se um dia descontinuarmos o Serviço, avisaremos com antecedência razoável e, quando viável, reembolsaremos proporcionalmente créditos pagos não usados.',
        ],
      },
      {
        h: '10. Alterações dos termos',
        p: [
          'Podemos atualizar estes Termos. Para mudanças substanciais, tentaremos avisar com pelo menos 14 dias de antecedência no site ou por e-mail. A data de “última atualização” indica sempre a versão vigente.',
        ],
      },
      {
        h: '11. Lei aplicável e disputas',
        p: [
          'Estes Termos são regidos pelas leis do principal local de negócio do operador, sem prejuízo das normas imperativas de proteção ao consumidor do seu país de residência. Em caso de disputa, envie um e-mail primeiro; buscaremos resolver de boa-fé.',
        ],
      },
      {
        h: '12. Contato',
        p: [
          'Dúvidas sobre estes Termos, cobranças ou reembolsos: support@squishygame.org ou 372509446@qq.com. Costumamos responder em um dia.',
        ],
      },
    ],
  },
} satisfies Record<string, LegalDoc>;
