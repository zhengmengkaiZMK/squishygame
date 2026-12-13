INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'play-dough-zh',original.slug,'zh','饺子捏捏乐的三种玩法','轻戳、横拉，再捏爆。同一个小笼包也能玩出三种手感。','玩法技巧',original.image,'轻点一下，小笼包就会晃动。试着改变落指的位置和按压的时间。

## 先捏脸颊

打开[饺子捏捏乐](/zh/dumpling-squishy)，在一只眼睛下方轻轻按压。等它闭上眼睛就松手。脸颊先弹回来，底部还会扁一小会儿。

## 拉一拉褶皱

抓住顶部的褶皱，向一侧拖动。再从底部边缘试一次。手指、触控板和鼠标都能控制拉伸方向。

## 听一声爆裂

在经典模式下按住中间约 1.6 秒。继续按住看碎片跳动，松手让它们重新聚成小笼包。打开声音，听听爆开前细小的噼啪声。',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='play-dough' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='zh');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'play-dough-pt',original.slug,'pt','Três jeitos de apertar um bolinho','Um toque leve, um puxão de lado e um estouro. Teste os três no mesmo bolinho.','Dicas de jogo',original.image,'Um toque faz o bolinho balançar. Mude o ponto de pressão e a duração para ver a massa se mover.

## Comece pela bochecha

Abra o [bolinho](/pt/dumpling-squishy) e pressione abaixo de um olho. Solte assim que os olhos fecharem. A bochecha volta antes da base.

## Puxe uma dobra

Pegue uma dobra no topo e arraste para o lado. Repita na borda inferior. Experimente com o dedo, o touchpad ou o mouse.

## Faça estourar

No modo clássico, segure o centro por cerca de 1,6 segundo. Observe os pedaços pularem e solte para juntá-los. Ative o som para ouvir os estalos antes do estouro.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='play-dough' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='pt');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'play-dough-ja',original.slug,'ja','おまんじゅうの3つの遊び方','つつく、横に伸ばす、弾けさせる。同じおまんじゅうで試してみよう。','遊び方',original.image,'軽くタップするとぷるんと揺れます。押す場所や長さを変えてみてください。

## ほっぺを押す

[おまんじゅう](/ja/dumpling-squishy)の片目の下を押し、目を閉じた瞬間に離します。ほっぺが先に戻り、底は少しだけ平らなままです。

## ひだを引っ張る

上のひだをつまんで横に引き、次は下の端から試しましょう。指でもマウスでもトラックパッドでも遊べます。

## 弾ける音を聞く

クラシックで中央を約1.6秒長押しします。かけらが跳ねるのを眺め、離して元に戻しましょう。音をオンにすると弾ける直前のプチプチ音も聞こえます。',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='play-dough' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='ja');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'play-dough-es',original.slug,'es','Tres maneras de apretar un dumpling','Un toque suave, un tirón lateral y una explosión. Prueba las tres en el mismo bollo.','Consejos',original.image,'Un toque hace que se tambalee. Cambia el punto y la duración de la presión para ver cómo se mueve la masa.

## Empieza por la mejilla

Abre el [dumpling](/es/dumpling-squishy) y pulsa debajo de un ojo. Suelta cuando se cierren los ojos. La mejilla rebota mientras la base sigue ancha un instante.

## Estira un pliegue

Agarra un pliegue superior y desliza hacia un lado. Repite desde el borde inferior con el dedo, el panel táctil o el ratón.

## Hazlo reventar

En modo clásico mantén pulsado el centro unos 1,6 segundos. Observa cómo saltan los trozos y suelta para reunirlos. Activa el sonido para oír el crujido previo.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='play-dough' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='es');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'play-dough-fr',original.slug,'fr','Trois façons de presser un ravioli','Une touche, un étirement de côté et un grand éclat. Essayez les trois sur le même ravioli.','Astuces',original.image,'Une petite tape le fait trembler. Variez le point de contact et la durée pour voir la pâte bouger.

## Commencez par la joue

Ouvrez le [ravioli](/fr/dumpling-squishy) et appuyez sous un œil. Relâchez quand les yeux se ferment. La joue rebondit avant que la base ne reprenne sa forme.

## Tirez un pli

Saisissez un pli du haut et tirez de côté. Recommencez depuis le bord inférieur, avec le doigt, le pavé tactile ou la souris.

## Faites-le éclater

En mode classique, maintenez le centre pendant environ 1,6 seconde. Regardez les morceaux rebondir puis relâchez pour les réunir. Activez le son pour écouter les crépitements avant l’éclat.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='play-dough' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='fr');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'gift-ideas-zh',original.slug,'zh','把你们的专属笑话藏进日历','三个小点子，让一件玩具和一句留言变成专属惊喜。','送礼灵感',original.image,'日历礼物最特别的部分，是朋友开门时读到的那句话。从一个只有你们知道的回忆开始吧。

## 回到某个地方

用草莓纪念一起摘草莓的下午，写下一个小细节，比如那件最爱的衬衫上怎么也洗不掉的红印。

## 发一张小邀请

送一个甜甜圈，约好下次喝咖啡的时间地点。记得选在约会前就能打开的门。

## 留一条线索

选一只青蛙，把你们的笑话变成一句谜语，让对方开门时发来答案。向朋友要公开日历链接，选空门、玩具，写好留言后付款。礼物会留在日历里，不用填地址。',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='gift-ideas' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='zh');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'gift-ideas-pt',original.slug,'pt','Um calendário cheio de piadas internas','Três ideias para transformar um brinquedo e um bilhete em uma surpresa pessoal.','Ideias de presentes',original.image,'O melhor é o bilhete que seu amigo lê ao abrir a porta. Comece por uma lembrança só de vocês.

## Revisite um lugar

Escolha um morango para lembrar a tarde da colheita. Conte um detalhe, como a mancha vermelha que ficou na camiseta favorita.

## Faça um convite

Mande um donut com hora e local do próximo café. Escolha uma porta que abra antes do encontro.

## Deixe uma pista

Escolha o sapinho e faça uma charada com a piada de vocês. Peça a resposta quando a porta abrir. Use o link público do amigo, escolha a porta vazia, o presente e o bilhete e pague. Não é preciso endereço.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='gift-ideas' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='pt');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'gift-ideas-ja',original.slug,'ja','二人だけの冗談をカレンダーに','おもちゃと短いメッセージで特別な驚きを贈る3つのヒント。','ギフトのヒント',original.image,'扉を開いたときに読むひと言が一番の楽しみ。二人だけの思い出から始めましょう。

## 思い出の場所

いちご狩りに行った午後を思い出して、いちごを選びます。お気に入りのシャツに残った赤いシミなど、小さな出来事を添えて。

## 小さなお誘い

ドーナツに次のお茶の日時と場所を書き添えます。約束の日より前に開く扉を選びましょう。

## ヒントを残す

カエルを選び、二人の冗談を一行のなぞなぞに。開けたら答えを送ってもらいましょう。友だちの公開リンクから空いた扉を選び、ギフトとメッセージを添えて決済します。住所は不要です。',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='gift-ideas' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='ja');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'gift-ideas-es',original.slug,'es','Un calendario de bromas compartidas','Tres ideas para convertir un juguete y una nota en una sorpresa personal.','Ideas para regalar',original.image,'Lo mejor es la nota que lee tu amigo al abrir la puerta. Piensa en un recuerdo que solo compartáis los dos.

## Vuelve a un lugar

Elige una fresa para recordar una tarde recogiendo fruta. Menciona la mancha roja que nunca salió de tu camiseta favorita.

## Haz una invitación

Envía un dónut con la hora y el lugar del próximo café. Elige una puerta que se abra antes de la cita.

## Deja una pista

Convierte una broma en una adivinanza con la rana y pide una respuesta al abrir. Usa el enlace público de tu amigo, elige puerta, regalo y nota y completa el pago. No hace falta dirección.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='gift-ideas' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='es');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'gift-ideas-fr',original.slug,'fr','Un calendrier de blagues entre amis','Trois idées pour transformer un jouet et un mot en surprise personnelle.','Idées cadeaux',original.image,'Le meilleur moment est la lecture du petit mot à l’ouverture. Partez d’un souvenir partagé à deux.

## Retrouvez un lieu

Choisissez une fraise pour rappeler une cueillette. Glissez un détail comme la tache rouge indélébile sur votre chemise préférée.

## Lancez une invitation

Offrez un donut avec le lieu et l’heure de votre prochain café. Choisissez une case qui s’ouvre avant le rendez-vous.

## Laissez un indice

Avec la grenouille, transformez une blague en devinette et demandez la réponse à l’ouverture. Utilisez le lien public de votre ami, choisissez une case libre, ajoutez cadeau et message puis payez. Aucune adresse requise.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='gift-ideas' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='fr');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'shop-guide-zh',original.slug,'zh','从屏幕到玩具架','怎么挑一款握在手里刚刚好的实物捏捏乐？','选购指南',original.image,'近景照片会放大玩具。购买[实物捏捏乐](/zh/shop)前，先看商家页面的三个细节。

## 比较尺寸

找出最宽处的尺寸，和手掌比一下。小笼包一只手就能握住，巨型草莓可能要两只手。

## 观察回弹

如果有视频，注意松手后的变化。慢回弹款会留下凹痕，慢慢鼓起来。弹性款几乎立刻复原。

## 核对选项

有些商品分多种颜色，或以盲盒发货。付款前确认所选款式与运费。付款、配送和退货由商家负责。',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='shop-guide' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='zh');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'shop-guide-pt',original.slug,'pt','Da tela para a estante','Como escolher um squishy que caiba na mão.','Guia de compras',original.image,'Fotos de perto podem enganar. Antes de escolher um [squishy físico](/pt/shop), confira três detalhes na loja.

## Compare o tamanho

Compare a maior medida com sua palma. Um bolinho cabe em uma mão e um morango gigante pode exigir duas.

## Observe o retorno

Veja o vídeo quando a mão solta o brinquedo. No retorno lento, a marca fica enquanto ele se expande. No rápido, volta quase na hora.

## Confira a opção

Alguns anúncios oferecem várias cores ou caixas surpresa. Confira o modelo e o frete antes de pagar. A loja cuida do pagamento, envio e devoluções.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='shop-guide' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='pt');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'shop-guide-ja',original.slug,'ja','画面からおもちゃ棚へ','手に合う実物のスクイーズの選び方。','購入ガイド',original.image,'接写では大きく見えがちです。[実物のスクイーズ](/ja/shop)を買う前に販売店で3点確認しましょう。

## 大きさを比べる

一番広い部分を手のひらと比較。小さなおまんじゅうは片手に収まりますが、大きないちごは両手が必要かもしれません。

## 戻り方を見る

動画では手を離した直後に注目。低反発ならへこみが残り、弾力のあるタイプならすぐ戻ります。

## 種類を確認

色違いやランダム商品もあります。支払い前に選択した種類と送料を確認しましょう。決済、配送、返品は販売店が担当します。',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='shop-guide' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='ja');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'shop-guide-es',original.slug,'es','De la pantalla a la estantería','Cómo elegir un squishy que se adapte a tu mano.','Guía de compra',original.image,'Una foto de cerca puede engañar. Antes de elegir un [squishy físico](/es/shop), revisa tres detalles en la tienda.

## Compara el tamaño

Compara el ancho máximo con tu palma. Un bollo pequeño cabe en una mano y una fresa gigante puede necesitar dos.

## Observa el rebote

Si hay vídeo, mira qué ocurre al soltarlo. En un modelo lento queda una marca mientras se recupera. Uno rápido vuelve casi al instante.

## Confirma la opción

Hay artículos con varios colores o cajas sorpresa. Revisa la opción y el envío antes de pagar. El vendedor gestiona el pago, envío y devoluciones.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='shop-guide' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='es');
--> statement-breakpoint
INSERT OR IGNORE INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at)
SELECT 'shop-guide-fr',original.slug,'fr','De l’écran à l’étagère','Choisir un squishy qui tient bien dans la main.','Guide d’achat',original.image,'Un gros plan peut tromper. Avant de choisir un [vrai squishy](/fr/shop), vérifiez trois détails chez le vendeur.

## Comparez la taille

Comparez sa plus grande largeur à votre paume. Un petit ravioli tient dans une main et une fraise géante peut en demander deux.

## Observez le rebond

Sur la vidéo, regardez le jouet quand la main le lâche. Une mousse lente garde le creux en reprenant sa forme. Une mousse rapide rebondit aussitôt.

## Vérifiez la variante

Certaines offres proposent plusieurs couleurs ou une boîte surprise. Vérifiez le modèle et les frais avant de payer. La boutique gère paiement, expédition et retours.',original.date,original.published,original.created_at,original.updated_at
FROM blog_posts AS original WHERE original.id='shop-guide' AND original.locale='en'
AND NOT EXISTS (SELECT 1 FROM blog_posts WHERE slug=original.slug AND locale='fr');
