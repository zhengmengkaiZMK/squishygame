import type { LegalDoc } from './legal';

export const privacyDocs = {
  en: {
    title: 'Privacy Policy',
    updated: 'Last updated: December 21, 2026',
    sections: [
      {
        h: '1. Who we are',
        p: [
          'Squishy (squishygame.org) is an entertainment website operated by an independent developer. We are the data controller for the personal data described in this policy.',
          'Privacy contact: support@squishygame.org or 372509446@qq.com.',
        ],
      },
      {
        h: '2. What data we collect',
        p: ['Data you provide when registering or purchasing:'],
        li: [
          'Account data: e-mail address, password (stored only as a salted hash). If you sign in with Google: your Google e-mail and basic profile name.',
          'Order data: purchased item, amount, currency, payment status, date, and the payment processor order identifiers. We never receive or store your full card number — card data is handled by our payment processors (see section 4).',
          'Uploads and creations: the photo you upload to the Studio and the 3D toy generated from it, kept in your personal shelf.',
          'Advent content: the calendar titles, notes and gift messages you write, and the share links you create.',
          'Support communications: e-mails you send us.',
        ],
      },
      {
        h: '3. Data collected automatically',
        p: ['When you browse the site:'],
        li: [
          'Technical data: IP address, device/browser type, operating system, language preference, referring page.',
          'Usage data: pages visited, features used and request logs, collected through the pvuv.ai analytics tool and our server logs.',
          'Cookies and browser storage: a session cookie keeps you signed in; language preference and, when you open a friend’s share link, the share attribution are stored in browser storage.',
        ],
      },
      {
        h: '4. How we use your data and who we share it with',
        p: [
          'We use your data to: provide and operate the Service; process payments; keep your account secure and prevent fraud and abuse; answer support requests; improve the Service; and comply with legal obligations.',
          'We do not sell your personal data. We share data only with the following providers, each processing data on our behalf:',
        ],
        li: [
          'Payment processors (Stripe, Waffo) — payment processing (card data is handled under PCI-DSS and never touches our servers).',
          'Google — sign-in with Google (OAuth profile).',
          'Cloudflare — website hosting, database (D1), file storage (R2) and e-mail delivery.',
          'fal.ai and Google — third-party AI services used to turn your photo into a 3D toy. Your photo is sent to them solely to perform the generation you requested and is not used to train AI models.',
          'pvuv.ai — anonymous traffic analytics.',
        ],
      },
      {
        h: '5. How we store and protect your data',
        p: [
          'The Service runs on Cloudflare’s infrastructure. Data is transmitted over TLS/HTTPS, passwords are stored as salted scrypt hashes, and uploaded photos are kept in private storage and served only to you or through the share links you explicitly create.',
          'Access to production data is restricted to the operator. If a security incident affecting your rights ever occurs, we will notify you and the relevant authorities as required by law.',
        ],
      },
      {
        h: '6. How long we keep your data',
        p: [
          'Account data is kept while your account is active. Uploaded photos and generated toys are kept until you delete them, delete your account, or the Service ends. Transaction records are retained as long as tax and accounting rules require. Server and analytics logs are kept for up to 12 months.',
          'After a verified deletion request, your personal data is removed within 30 days, except for the minimal records we are legally required to keep (e.g. transaction records).',
        ],
      },
      {
        h: '7. Your rights',
        p: [
          'You may request: a copy of your personal data (access and portability); correction of inaccurate data; deletion of your data; and withdrawal of consent for optional processing. You may also delete your account at any time.',
          'To exercise any of these rights, email support@squishygame.org from your account address. We respond within 30 days. Deleting your account removes your profile, shelf, uploads and remaining credits; minimal transaction records may be retained where required by law. If you are unsatisfied with our response, you may complain to your local data-protection authority.',
        ],
      },
      {
        h: '8. Children',
        p: [
          'The Service is not directed at children under 13 (or the higher minimum age of digital consent in your country). We do not knowingly collect their personal data. If you believe a child has provided us data, contact us and we will delete it promptly.',
        ],
      },
      {
        h: '9. Changes to this policy',
        p: [
          'We may update this policy as the Service evolves. The “last updated” date at the top always shows the current version; material changes will be announced on the site.',
        ],
      },
      {
        h: '10. Contact us',
        p: [
          'Privacy questions and data requests: support@squishygame.org or 372509446@qq.com. We usually reply within one day.',
        ],
      },
    ],
  },
  zh: {
    title: '隐私政策',
    updated: '最后更新：2026 年 12 月 21 日',
    sections: [
      {
        h: '1. 我们是谁',
        p: [
          'Squishy（squishygame.org）是一个由独立开发者运营的娱乐网站。我们是本政策所述个人数据的数据控制者。',
          '隐私联系方式：support@squishygame.org 或 372509446@qq.com。',
        ],
      },
      {
        h: '2. 我们收集哪些个人数据',
        p: ['你在注册或购买时主动提供的数据：'],
        li: [
          '账号信息：电子邮箱地址、密码（仅以加盐哈希形式存储）。如使用 Google 登录：你的 Google 邮箱与基本资料名称。',
          '订单与支付信息：所购项目、金额、币种、支付状态、日期，以及支付服务商的订单标识。我们不会收到或存储你的完整银行卡号——卡数据由支付服务商（Stripe、Waffo）处理（见第 4 节）。',
          '上传与生成内容：你上传到工坊的照片，以及由其生成的 3D 玩具，保存在你的个人作品架中。',
          '圣诞日历内容：你撰写的日历标题、留言与礼物祝福，以及你创建的分享链接。',
          '客服沟通记录：你发送给我们的电子邮件。',
        ],
      },
      {
        h: '3. 自动收集的数据',
        p: ['当你浏览本网站时：'],
        li: [
          '技术与设备信息：IP 地址、设备/浏览器类型、操作系统、语言偏好、来源页面。',
          '使用行为数据：访问的页面、使用的功能与请求日志，通过 pvuv.ai 统计工具和我们的服务器日志收集。',
          'Cookie 与浏览器存储：会话 Cookie 用于保持登录状态；语言偏好，以及你打开朋友的分享链接时的分享来源归因，保存在浏览器存储中。',
        ],
      },
      {
        h: '4. 我们如何使用数据、与谁共享',
        p: [
          '我们使用你的数据来：提供并运营本服务；处理支付；保障账号安全、防范欺诈与滥用；回复客服请求；改进本服务；以及履行法律义务。',
          '我们不出售你的个人数据。仅与下列代表我们处理数据的服务商共享：',
        ],
        li: [
          '支付服务商（Stripe、Waffo）—— 支付处理（卡数据按 PCI-DSS 标准处理，不经过我们的服务器）。',
          'Google —— Google 登录（OAuth 资料）。',
          'Cloudflare —— 网站托管、数据库（D1）、文件存储（R2）与邮件发送。',
          'fal.ai 与 Google —— 用于将照片转为 3D 玩具的第三方 AI 服务。你的照片仅用于完成你请求的生成任务，不会被用于训练 AI 模型。',
          'pvuv.ai —— 匿名流量统计。',
        ],
      },
      {
        h: '5. 数据的存储与保护',
        p: [
          '本服务运行在 Cloudflare 基础设施上。数据通过 TLS/HTTPS 传输，密码以加盐 scrypt 哈希存储，上传的照片保存在私有存储中，仅向你本人或通过你明确创建的分享链接提供访问。',
          '生产数据的访问权限仅限运营者。如发生影响你权益的安全事件，我们将依法通知你及相关监管机构。',
        ],
      },
      {
        h: '6. 数据保留期限',
        p: [
          '账号信息在账号存续期间保留。上传照片与生成的玩具在你删除它们、注销账号或本服务终止之前保留。交易记录按税务与会计法规要求的期限保留。服务器与统计日志最多保留 12 个月。',
          '经核实的删除请求处理后，你的个人数据将在 30 天内删除，法律要求我们保留的最少量记录（如交易记录）除外。',
        ],
      },
      {
        h: '7. 你的权利',
        p: [
          '你可以请求：获取个人数据副本（查阅权与可携带权）；更正不准确的数据；删除你的数据；以及撤回对可选处理的同意。你也可以随时注销账号。',
          '行使上述权利时，请用账号邮箱发送邮件至 support@squishygame.org。我们会在 30 天内回复。注销账号将删除你的个人资料、作品架、上传内容与剩余次数；法律要求保留的最少量交易记录除外。如对我们的处理不满意，你可以向你所在地的数据保护机构投诉。',
        ],
      },
      {
        h: '8. 未成年人保护',
        p: [
          '本服务不面向 13 岁以下儿童（或你所在国家更高的数字同意年龄），我们不会有意收集其个人数据。如你认为有儿童向我们提供了数据，请联系我们，我们将立即删除。',
        ],
      },
      {
        h: '9. 政策的变更',
        p: [
          '随着服务演进，我们可能更新本政策。页面顶部的“最后更新”日期始终显示当前版本；重大变更将在网站上公告。',
        ],
      },
      {
        h: '10. 联系我们',
        p: [
          '隐私问题与数据请求：support@squishygame.org 或 372509446@qq.com。我们通常会在一天内回复。',
        ],
      },
    ],
  },
  ja: {
    title: 'プライバシーポリシー',
    updated: '最終更新日：2026 年 12 月 21 日',
    sections: [
      {
        h: '1. 運営者について',
        p: [
          'Squishy（squishygame.org）は個人開発者が運営するエンターテインメントサイトです。当社は、本ポリシーに記載された個人データのデータ管理者です。',
          'プライバシーに関するお問い合わせ：support@squishygame.org または 372509446@qq.com。',
        ],
      },
      {
        h: '2. 収集する個人データ',
        p: ['登録・購入時にご本人が提供するデータ：'],
        li: [
          'アカウント情報：メールアドレス、パスワード（ソルト付きハッシュのみ保存）。Google ログインの場合：Google のメールアドレスと基本プロフィール名。',
          '注文・決済情報：購入項目、金額、通貨、支払い状態、日付、決済代行業者の注文識別子。カード番号の全体を取得・保存することはありません（第 4 節参照）。',
          'アップロードと生成物：スタジオにアップロードした写真と、そこから生成した 3D トイ。個人のギャラリーに保存されます。',
          'アドベントカレンダーの内容：作成したカレンダーのタイトル、メモ、ギフトメッセージ、共有リンク。',
          'サポート対応記録：当社宛のメール。',
        ],
      },
      {
        h: '3. 自動的に収集するデータ',
        p: ['サイト閲覧時：'],
        li: [
          '技術情報：IP アドレス、端末/ブラウザ種別、OS、言語設定、参照元ページ。',
          '利用データ：閲覧ページ、利用機能、リクエストログ。pvuv.ai の解析ツールとサーバーログにより収集します。',
          'Cookie とブラウザストレージ：セッション Cookie はログイン維持のため、言語設定、友人の共有リンクを開いた際の共有帰属情報はブラウザストレージに保存します。',
        ],
      },
      {
        h: '4. 利用目的と第三者提供',
        p: [
          '当社はデータを次の目的で利用します：本サービスの提供・運営、決済処理、アカウント保護と不正防止、サポート対応、サービス改善、法令遵守。',
          '当社は個人データを販売しません。データは以下の委託先とのみ共有されます：',
        ],
        li: [
          '決済代行業者（Stripe、Waffo）—— 決済処理（カードデータは PCI-DSS の下で処理され、当社サーバーを経由しません）。',
          'Google —— Google ログイン（OAuth プロフィール）。',
          'Cloudflare —— ホスティング、データベース（D1）、ファイルストレージ（R2）、メール送信。',
          'fal.ai および Google —— 写真を 3D トイに変換する第三者 AI サービス。写真はご依頼の生成のためだけに送信され、AI モデルの学習には使用されません。',
          'pvuv.ai —— 匿名のトラフィック解析。',
        ],
      },
      {
        h: '5. 保存と保護',
        p: [
          '本サービスは Cloudflare のインフラ上で動作します。データは TLS/HTTPS で通信され、パスワードはソルト付き scrypt ハッシュで保存され、アップロードされた写真は非公開ストレージに保管され、ご本人または明示的に作成した共有リンク経由でのみ提供されます。',
          '本番データへのアクセスは運営者に限定されます。権利に影響する安全インシデントが発生した場合は、法令に従って本人および関係機関に通知します。',
        ],
      },
      {
        h: '6. 保存期間',
        p: [
          'アカウント情報はアカウントが有効な間保存します。写真と生成物は、削除・アカウント解約・サービス終了まで保存します。取引記録は税務・会計法令で必要な期間保存します。サーバーおよび解析ログは最長 12 か月保存します。',
          '確認済みの削除請求後、法令で保存が義務付けられた最小限の記録（取引記録など）を除き、30 日以内に個人データを削除します。',
        ],
      },
      {
        h: '7. 利用者の権利',
        p: [
          '本人は、個人データの写しの取得（アクセス・ポータビリティ）、訂正、削除、任意処理への同意撤回を請求できます。アカウントはいつでも削除できます。',
          '権利を行使する場合は、アカウント登録のメールアドレスから support@squishygame.org へご連絡ください。30 日以内に対応します。アカウント削除により、プロフィール、ギャラリー、アップロード物、残り回数が削除されます。法令で必要な最小限の取引記録を除きます。対応に不満がある場合は、所在地のデータ保護機関に申し立てできます。',
        ],
      },
      {
        h: '8. 児童について',
        p: [
          '本サービスは 13 歳未満（またはお住まいの国でより高いデジタル同意年齢）の児童を対象としておらず、その個人データを意図的に収集しません。児童からデータを提供された場合はご連絡ください。速やかに削除します。',
        ],
      },
      {
        h: '9. ポリシーの変更',
        p: [
          'サービスの発展に伴い本ポリシーを更新することがあります。上部の「最終更新日」が常に現行版を示し、重要な変更はサイト上でお知らせします。',
        ],
      },
      {
        h: '10. お問い合わせ',
        p: [
          'プライバシーに関するご質問・データに関するご請求：support@squishygame.org または 372509446@qq.com。通常 1 日以内に返信します。',
        ],
      },
    ],
  },
  es: {
    title: 'Política de Privacidad',
    updated: 'Última actualización: 21 de diciembre de 2026',
    sections: [
      {
        h: '1. Quiénes somos',
        p: [
          'Squishy (squishygame.org) es un sitio de entretenimiento operado por un desarrollador independiente. Somos el responsable del tratamiento de los datos personales descritos en esta política.',
          'Contacto de privacidad: support@squishygame.org o 372509446@qq.com.',
        ],
      },
      {
        h: '2. Qué datos recogemos',
        p: ['Datos que facilitas al registrarte o comprar:'],
        li: [
          'Datos de cuenta: correo electrónico y contraseña (guardada solo como hash con sal). Si inicias sesión con Google: tu correo de Google y tu nombre de perfil básico.',
          'Datos de pedidos y pagos: artículo comprado, importe, moneda, estado del pago, fecha e identificadores de pedido del procesador de pagos. Nunca recibimos ni almacenamos tu número completo de tarjeta — los datos de tarjeta los gestionan nuestros procesadores de pagos (ver sección 4).',
          'Subidas y creaciones: la foto que subes al Studio y el juguete 3D generado a partir de ella, guardados en tu estantería personal.',
          'Contenido de adviento: los títulos, notas y mensajes de regalo que escribas, y los enlaces para compartir que crees.',
          'Comunicaciones de soporte: los correos que nos envías.',
        ],
      },
      {
        h: '3. Datos recogidos automáticamente',
        p: ['Cuando navegas por el sitio:'],
        li: [
          'Datos técnicos: dirección IP, tipo de dispositivo/navegador, sistema operativo, preferencia de idioma, página de procedencia.',
          'Datos de uso: páginas visitadas, funciones utilizadas y registros de peticiones, recogidos mediante la herramienta de analítica pvuv.ai y los registros del servidor.',
          'Cookies y almacenamiento del navegador: una cookie de sesión te mantiene conectado; la preferencia de idioma y, al abrir el enlace compartido de un amigo, la atribución de procedencia se guardan en el almacenamiento del navegador.',
        ],
      },
      {
        h: '4. Cómo usamos tus datos y con quién los compartimos',
        p: [
          'Usamos tus datos para: prestar y operar el Servicio; procesar pagos; proteger tu cuenta y prevenir fraude y abuso; responder a solicitudes de soporte; mejorar el Servicio; y cumplir obligaciones legales.',
          'No vendemos tus datos personales. Solo los compartimos con los siguientes proveedores, que los tratan en nuestro nombre:',
        ],
        li: [
          'Procesadores de pagos (Stripe, Waffo) — procesamiento de pagos (los datos de tarjeta se tratan bajo PCI-DSS y nunca pasan por nuestros servidores).',
          'Google — inicio de sesión con Google (perfil OAuth).',
          'Cloudflare — alojamiento web, base de datos (D1), almacenamiento de archivos (R2) y envío de correo.',
          'fal.ai y Google — servicios de IA de terceros usados para convertir tu foto en un juguete 3D. Tu foto se les envía únicamente para realizar la generación solicitada y no se usa para entrenar modelos de IA.',
          'pvuv.ai — analítica de tráfico anónima.',
        ],
      },
      {
        h: '5. Cómo almacenamos y protegemos tus datos',
        p: [
          'El Servicio funciona sobre la infraestructura de Cloudflare. Los datos se transmiten por TLS/HTTPS, las contraseñas se guardan como hashes scrypt con sal y las fotos subidas se mantienen en almacenamiento privado, servidas solo a ti o mediante los enlaces para compartir que crees explícitamente.',
          'El acceso a los datos de producción está restringido al operador. Si se produjera un incidente de seguridad que afecte a tus derechos, te lo notificaremos junto con las autoridades correspondientes según exija la ley.',
        ],
      },
      {
        h: '6. Cuánto tiempo conservamos tus datos',
        p: [
          'Los datos de cuenta se conservan mientras la cuenta esté activa. Las fotos subidas y los juguetes generados se conservan hasta que los borres, elimines tu cuenta o finalice el Servicio. Los registros de transacciones se conservan durante el plazo que exijan las normas fiscales y contables. Los registros del servidor y de analítica se conservan hasta 12 meses.',
          'Tras una solicitud de borrado verificada, tus datos personales se eliminan en un plazo de 30 días, salvo los registros mínimos que la ley nos obligue a conservar (p. ej., transacciones).',
        ],
      },
      {
        h: '7. Tus derechos',
        p: [
          'Puedes solicitar: una copia de tus datos personales (acceso y portabilidad); la corrección de datos inexactos; la eliminación de tus datos; y retirar el consentimiento para tratamientos opcionales. También puedes eliminar tu cuenta en cualquier momento.',
          'Para ejercer estos derechos, escribe a support@squishygame.org desde el correo de tu cuenta. Respondemos en 30 días. Al eliminar tu cuenta se borran tu perfil, estantería, subidas y créditos restantes; podrán conservarse registros mínimos de transacciones cuando la ley lo exija. Si no estás satisfecho con nuestra respuesta, puedes reclamar ante la autoridad de protección de datos de tu país.',
        ],
      },
      {
        h: '8. Menores',
        p: [
          'El Servicio no está dirigido a menores de 13 años (ni a la edad mínima de consentimiento digital superior de tu país). No recogemos sus datos a sabiendas. Si crees que un menor nos ha facilitado datos, contáctanos y los borraremos de inmediato.',
        ],
      },
      {
        h: '9. Cambios en esta política',
        p: [
          'Podemos actualizar esta política a medida que evoluciona el Servicio. La fecha de “última actualización” de arriba indica siempre la versión vigente; los cambios sustanciales se anunciarán en el sitio.',
        ],
      },
      {
        h: '10. Contacto',
        p: [
          'Preguntas de privacidad y solicitudes de datos: support@squishygame.org o 372509446@qq.com. Solemos responder en un día.',
        ],
      },
    ],
  },
  fr: {
    title: 'Politique de Confidentialité',
    updated: 'Dernière mise à jour : 21 décembre 2026',
    sections: [
      {
        h: '1. Qui sommes-nous',
        p: [
          'Squishy (squishygame.org) est un site de divertissement exploité par un développeur indépendant. Nous sommes le responsable du traitement des données personnelles décrites dans la présente politique.',
          'Contact confidentialité : support@squishygame.org ou 372509446@qq.com.',
        ],
      },
      {
        h: '2. Données que nous collectons',
        p: [
          'Données que vous fournissez lors de l’inscription ou d’un achat :',
        ],
        li: [
          'Données de compte : adresse e-mail et mot de passe (stocké uniquement sous forme de hachage salé). Connexion Google : votre e-mail Google et votre nom de profil de base.',
          'Données de commande et de paiement : article acheté, montant, devise, statut du paiement, date et identifiants de commande des prestataires de paiement. Nous ne recevons ni ne stockons jamais votre numéro de carte complet — les données de carte sont traitées par nos prestataires de paiement (voir section 4).',
          'Envois et créations : la photo que vous téléversez dans le Studio et le jouet 3D généré à partir de celle-ci, conservés dans votre étagère personnelle.',
          'Contenu de l’Avent : les titres de calendrier, notes et messages de cadeau que vous rédigez, et les liens de partage que vous créez.',
          'Échanges avec le support : les e-mails que vous nous envoyez.',
        ],
      },
      {
        h: '3. Données collectées automatiquement',
        p: ['Lorsque vous naviguez sur le site :'],
        li: [
          'Données techniques : adresse IP, type d’appareil/navigateur, système d’exploitation, préférence de langue, page de provenance.',
          'Données d’usage : pages visitées, fonctionnalités utilisées et journaux de requêtes, collectés via l’outil d’analyse pvuv.ai et les journaux de nos serveurs.',
          'Cookies et stockage du navigateur : un cookie de session vous maintient connecté ; la préférence de langue et, à l’ouverture du lien de partage d’un ami, l’attribution du partage sont stockées dans le navigateur.',
        ],
      },
      {
        h: '4. Utilisation de vos données et partage',
        p: [
          'Nous utilisons vos données pour : fournir et exploiter le Service ; traiter les paiements ; sécuriser votre compte et prévenir la fraude et les abus ; répondre aux demandes de support ; améliorer le Service ; et respecter nos obligations légales.',
          'Nous ne vendons pas vos données personnelles. Nous ne les partageons qu’avec les prestataires suivants, qui les traitent pour notre compte :',
        ],
        li: [
          'Prestataires de paiement (Stripe, Waffo) — traitement des paiements (les données de carte sont traitées selon PCI-DSS et ne transitent jamais par nos serveurs).',
          'Google — connexion avec Google (profil OAuth).',
          'Cloudflare — hébergement du site, base de données (D1), stockage de fichiers (R2) et envoi d’e-mails.',
          'fal.ai et Google — services d’IA tiers utilisés pour transformer votre photo en jouet 3D. Votre photo ne leur est envoyée que pour réaliser la génération demandée et n’est pas utilisée pour entraîner des modèles d’IA.',
          'pvuv.ai — analyse de trafic anonyme.',
        ],
      },
      {
        h: '5. Conservation et protection de vos données',
        p: [
          'Le Service fonctionne sur l’infrastructure de Cloudflare. Les données transitent par TLS/HTTPS, les mots de passe sont stockés sous forme de hachage scrypt salé, et les photos envoyées sont conservées dans un stockage privé, servies uniquement à vous ou via les liens de partage que vous créez explicitement.',
          'L’accès aux données de production est réservé à l’exploitant. En cas d’incident de sécurité affectant vos droits, nous vous en informerons, ainsi que les autorités compétentes, comme l’exige la loi.',
        ],
      },
      {
        h: '6. Durée de conservation',
        p: [
          'Les données de compte sont conservées tant que votre compte est actif. Les photos envoyées et les jouets générés sont conservés jusqu’à leur suppression, la suppression de votre compte ou la fin du Service. Les enregistrements de transactions sont conservés pendant la durée exigée par les règles fiscales et comptables. Les journaux serveur et d’analyse sont conservés jusqu’à 12 mois.',
          'Après une demande de suppression vérifiée, vos données personnelles sont supprimées sous 30 jours, à l’exception des enregistrements minimaux que la loi nous oblige à conserver (p. ex. transactions).',
        ],
      },
      {
        h: '7. Vos droits',
        p: [
          'Vous pouvez demander : une copie de vos données personnelles (accès et portabilité) ; la rectification des données inexactes ; la suppression de vos données ; et le retrait de votre consentement pour les traitements facultatifs. Vous pouvez également supprimer votre compte à tout moment.',
          'Pour exercer ces droits, écrivez à support@squishygame.org depuis l’adresse de votre compte. Nous répondons sous 30 jours. La suppression du compte efface votre profil, votre étagère, vos envois et vos crédits restants ; des enregistrements minimaux de transactions pourront être conservés si la loi l’exige. Si notre réponse ne vous satisfait pas, vous pouvez saisir l’autorité de protection des données de votre pays.',
        ],
      },
      {
        h: '8. Mineurs',
        p: [
          'Le Service ne s’adresse pas aux enfants de moins de 13 ans (ni à l’âge minimal de consentement numérique supérieur de votre pays). Nous ne collectons pas sciemment leurs données. Si vous pensez qu’un enfant nous a transmis des données, contactez-nous et nous les supprimerons rapidement.',
        ],
      },
      {
        h: '9. Modification de cette politique',
        p: [
          'Nous pouvons mettre à jour cette politique à mesure que le Service évolue. La date de « dernière mise à jour » en haut de page indique toujours la version en vigueur ; les changements substantiels seront annoncés sur le site.',
        ],
      },
      {
        h: '10. Nous contacter',
        p: [
          'Questions de confidentialité et demandes relatives aux données : support@squishygame.org ou 372509446@qq.com. Nous répondons généralement sous un jour.',
        ],
      },
    ],
  },
  pt: {
    title: 'Política de Privacidade',
    updated: 'Última atualização: 21 de dezembro de 2026',
    sections: [
      {
        h: '1. Quem somos',
        p: [
          'Squishy (squishygame.org) é um site de entretenimento operado por um desenvolvedor independente. Somos o controlador dos dados pessoais descritos nesta política.',
          'Contato de privacidade: support@squishygame.org ou 372509446@qq.com.',
        ],
      },
      {
        h: '2. Quais dados coletamos',
        p: ['Dados que você fornece ao se registrar ou comprar:'],
        li: [
          'Dados da conta: e-mail e senha (armazenada apenas como hash com sal). Login com Google: seu e-mail do Google e nome básico do perfil.',
          'Dados de pedidos e pagamentos: item comprado, valor, moeda, status do pagamento, data e identificadores de pedido dos processadores de pagamento. Nunca recebemos nem armazenamos o número completo do seu cartão — os dados do cartão são tratados pelos nossos processadores de pagamento (ver seção 4).',
          'Envios e criações: a foto que você envia ao Studio e o brinquedo 3D gerado a partir dela, guardados na sua estante pessoal.',
          'Conteúdo do advento: os títulos de calendário, notas e mensagens de presente que você escreve, e os links de compartilhamento que você cria.',
          'Comunicações de suporte: os e-mails que você nos envia.',
        ],
      },
      {
        h: '3. Dados coletados automaticamente',
        p: ['Quando você navega pelo site:'],
        li: [
          'Dados técnicos: endereço IP, tipo de dispositivo/navegador, sistema operacional, preferência de idioma, página de origem.',
          'Dados de uso: páginas visitadas, recursos utilizados e registros de requisições, coletados pela ferramenta de análise pvuv.ai e pelos registros do nosso servidor.',
          'Cookies e armazenamento do navegador: um cookie de sessão mantém você conectado; a preferência de idioma e, ao abrir o link compartilhado de um amigo, a atribuição de origem ficam no armazenamento do navegador.',
        ],
      },
      {
        h: '4. Como usamos seus dados e com quem compartilhamos',
        p: [
          'Usamos seus dados para: fornecer e operar o Serviço; processar pagamentos; proteger sua conta e prevenir fraude e abuso; responder solicitações de suporte; melhorar o Serviço; e cumprir obrigações legais.',
          'Não vendemos seus dados pessoais. Compartilhamos apenas com os seguintes provedores, que os tratam em nosso nome:',
        ],
        li: [
          'Processadores de pagamento (Stripe, Waffo) — processamento de pagamentos (dados de cartão são tratados sob PCI-DSS e nunca passam pelos nossos servidores).',
          'Google — login com Google (perfil OAuth).',
          'Cloudflare — hospedagem do site, banco de dados (D1), armazenamento de arquivos (R2) e envio de e-mails.',
          'fal.ai e Google — serviços de IA de terceiros usados para transformar sua foto em um brinquedo 3D. Sua foto é enviada apenas para realizar a geração solicitada e não é usada para treinar modelos de IA.',
          'pvuv.ai — análise de tráfego anônima.',
        ],
      },
      {
        h: '5. Como armazenamos e protegemos seus dados',
        p: [
          'O Serviço roda na infraestrutura da Cloudflare. Os dados são transmitidos por TLS/HTTPS, as senhas são guardadas como hash scrypt com sal e as fotos enviadas ficam em armazenamento privado, servidas apenas a você ou pelos links de compartilhamento que você criar explicitamente.',
          'O acesso aos dados de produção é restrito ao operador. Se ocorrer um incidente de segurança que afete seus direitos, notificaremos você e as autoridades competentes conforme exigido por lei.',
        ],
      },
      {
        h: '6. Por quanto tempo mantemos seus dados',
        p: [
          'Os dados da conta são mantidos enquanto ela estiver ativa. Fotos enviadas e brinquedos gerados são mantidos até você excluí-los, excluir sua conta ou o fim do Serviço. Registros de transações são mantidos pelo prazo exigido pelas normas fiscais e contábeis. Registros de servidor e de análise são mantidos por até 12 meses.',
          'Após uma solicitação de exclusão verificada, seus dados pessoais são removidos em até 30 dias, exceto os registros mínimos que a lei nos obriga a manter (p. ex., transações).',
        ],
      },
      {
        h: '7. Seus direitos',
        p: [
          'Você pode solicitar: uma cópia dos seus dados pessoais (acesso e portabilidade); correção de dados imprecisos; exclusão dos seus dados; e retirada do consentimento para tratamentos opcionais. Você também pode excluir sua conta a qualquer momento.',
          'Para exercer esses direitos, escreva para support@squishygame.org a partir do e-mail da sua conta. Respondemos em 30 dias. A exclusão da conta remove seu perfil, estante, envios e créditos restantes; registros mínimos de transações poderão ser mantidos quando a lei exigir. Se ficar insatisfeito com nossa resposta, você pode reclamar à autoridade de proteção de dados do seu país.',
        ],
      },
      {
        h: '8. Crianças',
        p: [
          'O Serviço não é direcionado a menores de 13 anos (nem à idade mínima de consentimento digital superior do seu país). Não coletamos seus dados intencionalmente. Se você acredita que uma criança nos forneceu dados, entre em contato e os excluiremos prontamente.',
        ],
      },
      {
        h: '9. Alterações desta política',
        p: [
          'Podemos atualizar esta política conforme o Serviço evolui. A data de “última atualização” no topo indica sempre a versão vigente; mudanças substanciais serão anunciadas no site.',
        ],
      },
      {
        h: '10. Contato',
        p: [
          'Dúvidas de privacidade e solicitações de dados: support@squishygame.org ou 372509446@qq.com. Costumamos responder em um dia.',
        ],
      },
    ],
  },
} satisfies Record<string, LegalDoc>;
