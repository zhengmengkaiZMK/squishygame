UPDATE blog_posts
SET content = replace(content, 'Hold the middle for about 1.6 seconds. Keep pressing to watch the pieces bounce, then release to gather them into a bun again. Turn on the speaker to hear the little crackles leading up to the pop.', 'In Classic mode, hold the center for about 1.6 seconds to pop the dumpling. In Slow press mode, knead different spots until the pressure meter reaches 100%.'),
    updated_at = unixepoch() * 1000
WHERE slug = 'three-ways-to-squeeze' AND locale = 'en'
  AND instr(content, 'Hold the middle for about 1.6 seconds. Keep pressing to watch the pieces bounce, then release to gather them into a bun again. Turn on the speaker to hear the little crackles leading up to the pop.') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = content || '

## Golden Dumpling in a steamer

![Golden Dumpling in a steamer — Funny Squishy](/shop/golden-bao.webp)

[Product photo and listing · Funny Squishy](https://funnysquishy.com/products/golden-dumpling-squishy-in-steamer-basket-cute-smiling-toy) · [Seller’s size and rebound chart](https://funnysquishy.com/blogs/news/how-to-make-a-slow-rising-squishy)

**Seller specifications**

Funny Squishy lists the slow-rise foam bun at about 7 cm, with a rebound time of roughly 3 seconds. Both figures come from the seller. We haven’t tested a sample.

**How we suggest checking the rebound**

Set the bun on a flat surface. Press the top once with the pad of your thumb, then lift your thumb completely. Time how long the pleats take to regain their shape. Use the same depth for each press so you can compare results.',
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf' AND locale = 'en'
  AND instr(content, 'golden-bao.webp') = 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = replace(content, '在经典模式下按住中间约 1.6 秒。继续按住看碎片跳动，松手让它们重新聚成小笼包。打开声音，听听爆开前细小的噼啪声。', '在经典模式下，按住小笼包中心约 1.6 秒就能捏爆它。在慢捏模式下，揉压不同部位，直到压力计达到 100%。'),
    updated_at = unixepoch() * 1000
WHERE slug = 'three-ways-to-squeeze' AND locale = 'zh'
  AND instr(content, '在经典模式下按住中间约 1.6 秒。继续按住看碎片跳动，松手让它们重新聚成小笼包。打开声音，听听爆开前细小的噼啪声。') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = content || '

## 蒸笼里的黄金饺子

![蒸笼里的黄金饺子 — Funny Squishy](/shop/golden-bao.webp)

[商家照片与商品页 · Funny Squishy](https://funnysquishy.com/products/golden-dumpling-squishy-in-steamer-basket-cute-smiling-toy) · [尺寸和回弹时间表](https://funnysquishy.com/blogs/news/how-to-make-a-slow-rising-squishy)

**商家规格**

Funny Squishy 标注这款慢回弹泡棉小笼包约 7 厘米，约 3 秒回弹。两项数据均来自商家，我们未对样品进行实测。

**编辑建议：如何比较回弹速度**

把小笼包放在平面上，用拇指指腹按压顶部一次，完全松手时开始计时，直到褶皱恢复原状。比较时尽量保持每次按压深度一致。',
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf' AND locale = 'zh'
  AND instr(content, 'golden-bao.webp') = 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = replace(content, 'No modo clássico, segure o centro por cerca de 1,6 segundo. Observe os pedaços pularem e solte para juntá-los. Ative o som para ouvir os estalos antes do estouro.', 'No modo Clássico, segure o centro por cerca de 1,6 segundo para estourar o bolinho. No modo Pressão lenta, amasse pontos diferentes até o medidor de pressão chegar a 100%.'),
    updated_at = unixepoch() * 1000
WHERE slug = 'three-ways-to-squeeze' AND locale = 'pt'
  AND instr(content, 'No modo clássico, segure o centro por cerca de 1,6 segundo. Observe os pedaços pularem e solte para juntá-los. Ative o som para ouvir os estalos antes do estouro.') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = content || '

## Bolinho dourado na cesta de bambu

![Bolinho dourado na cesta de bambu — Funny Squishy](/shop/golden-bao.webp)

[Foto e página do produto · Funny Squishy](https://funnysquishy.com/products/golden-dumpling-squishy-in-steamer-basket-cute-smiling-toy) · [Tabela de medidas e tempo de retorno](https://funnysquishy.com/blogs/news/how-to-make-a-slow-rising-squishy)

**Dados da loja**

Segundo a Funny Squishy, o bolinho de espuma mede cerca de 7 cm e volta à forma em aproximadamente 3 segundos. Não testamos uma amostra.

**Como sugerimos comparar o retorno**

Apoie o bolinho em uma superfície plana. Pressione o topo uma vez com a polpa do polegar e solte por completo. Conte o tempo até as dobras voltarem à forma original. Mantenha a mesma profundidade a cada teste.',
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf' AND locale = 'pt'
  AND instr(content, 'golden-bao.webp') = 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = replace(content, 'クラシックで中央を約1.6秒長押しします。かけらが跳ねるのを眺め、離して元に戻しましょう。音をオンにすると弾ける直前のプチプチ音も聞こえます。', '「クラシック」では、肉まんの中央を約1.6秒長押しすると弾けます。「じっくり」では、圧力計が100%になるまでいろいろな場所を押してこねます。'),
    updated_at = unixepoch() * 1000
WHERE slug = 'three-ways-to-squeeze' AND locale = 'ja'
  AND instr(content, 'クラシックで中央を約1.6秒長押しします。かけらが跳ねるのを眺め、離して元に戻しましょう。音をオンにすると弾ける直前のプチプチ音も聞こえます。') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = content || '

## せいろ入りの黄金まん

![せいろ入りの黄金まん — Funny Squishy](/shop/golden-bao.webp)

[販売店の写真と商品ページ · Funny Squishy](https://funnysquishy.com/products/golden-dumpling-squishy-in-steamer-basket-cute-smiling-toy) · [サイズと復元時間の比較表](https://funnysquishy.com/blogs/news/how-to-make-a-slow-rising-squishy)

**販売店の公表値**

Funny Squishyによると、この低反発フォーム製の肉まんは約7cmで、約3秒で元に戻ります。いずれも販売店の数値で、編集部では実物を計測していません。

**編集部おすすめの比べ方**

平らな場所に置き、親指の腹で上から一度押します。指を完全に離した瞬間からひだが元に戻るまでの時間を測ります。比べるときは毎回同じ深さまで押しましょう。',
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf' AND locale = 'ja'
  AND instr(content, 'golden-bao.webp') = 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = replace(content, 'En modo clásico mantén pulsado el centro unos 1,6 segundos. Observa cómo saltan los trozos y suelta para reunirlos. Activa el sonido para oír el crujido previo.', 'En modo Clásico, mantén pulsado el centro unos 1,6 segundos para reventar el dumpling. En Presión lenta, amasa distintos puntos hasta que el medidor de presión llegue al 100 %.'),
    updated_at = unixepoch() * 1000
WHERE slug = 'three-ways-to-squeeze' AND locale = 'es'
  AND instr(content, 'En modo clásico mantén pulsado el centro unos 1,6 segundos. Observa cómo saltan los trozos y suelta para reunirlos. Activa el sonido para oír el crujido previo.') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = content || '

## Dumpling dorado en vaporera

![Dumpling dorado en vaporera — Funny Squishy](/shop/golden-bao.webp)

[Foto y ficha del producto · Funny Squishy](https://funnysquishy.com/products/golden-dumpling-squishy-in-steamer-basket-cute-smiling-toy) · [Tabla de medidas y recuperación](https://funnysquishy.com/blogs/news/how-to-make-a-slow-rising-squishy)

**Datos de la tienda**

Según Funny Squishy, este dumpling de espuma mide unos 7 cm y tarda unos 3 segundos en recuperar su forma. No hemos probado una muestra.

**Cómo recomendamos comparar el tiempo**

Colócalo sobre una superficie plana. Presiona una vez la parte superior con la yema del pulgar y suelta del todo. Cronometra cuánto tardan los pliegues en recuperar su forma. Mantén la misma profundidad en cada prueba.',
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf' AND locale = 'es'
  AND instr(content, 'golden-bao.webp') = 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = replace(content, 'En mode classique, maintenez le centre pendant environ 1,6 seconde. Regardez les morceaux rebondir puis relâchez pour les réunir. Activez le son pour écouter les crépitements avant l’éclat.', 'En mode classique, appuyez au centre pendant environ 1,6 seconde pour faire éclater le ravioli. En mode lent, malaxez différents endroits jusqu’à ce que la jauge de pression atteigne 100 %.'),
    updated_at = unixepoch() * 1000
WHERE slug = 'three-ways-to-squeeze' AND locale = 'fr'
  AND instr(content, 'En mode classique, maintenez le centre pendant environ 1,6 seconde. Regardez les morceaux rebondir puis relâchez pour les réunir. Activez le son pour écouter les crépitements avant l’éclat.') > 0;
--> statement-breakpoint
UPDATE blog_posts
SET content = content || '

## Ravioli doré dans son panier vapeur

![Ravioli doré dans son panier vapeur — Funny Squishy](/shop/golden-bao.webp)

[Photo et fiche du produit · Funny Squishy](https://funnysquishy.com/products/golden-dumpling-squishy-in-steamer-basket-cute-smiling-toy) · [Tableau des dimensions et du temps de reprise](https://funnysquishy.com/blogs/news/how-to-make-a-slow-rising-squishy)

**Données du vendeur**

Selon Funny Squishy, ce ravioli en mousse mesure environ 7 cm et reprend sa forme en 3 secondes environ. Nous n’avons pas testé d’échantillon.

**Notre conseil pour comparer les temps**

Posez le ravioli sur une surface plane. Appuyez une fois sur le dessus avec la pulpe du pouce. Retirez le pouce et chronométrez le retour des plis à leur forme initiale. Gardez la même profondeur de pression à chaque essai.',
    updated_at = unixepoch() * 1000
WHERE slug = 'from-screen-to-shelf' AND locale = 'fr'
  AND instr(content, 'golden-bao.webp') = 0;
