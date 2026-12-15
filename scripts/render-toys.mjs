import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
const server = await createServer({
  configFile: false,
  cacheDir: 'node_modules/.vite-toy-preview',
  server: { port: 5144 },
});
server.middlewares.use('/preview', (_, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.end('<canvas/>');
});
await server.listen();
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage();

  await p.goto(server.resolvedUrls.local[0] + 'preview');
  const data = await p.evaluate(async (wrapsOnly) => {
    const T = await import('/node_modules/three/build/three.module.js');
    const { makeToy } = await import('/src/squishy/model.ts');
    const { gifts } = await import('/src/squishy/catalog.ts');
    const { themes } = await import('/src/squishy/rarity.ts');
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(900, 900);
    const camera = new T.OrthographicCamera(-1.25, 1.25, 1.25, -1.25, 0.01, 10);
    camera.position.z = 5;
    const { chest, lightStage } = await import('/src/squishy/chest.ts');
    const { packageModel, openLid } = await import('/src/squishy/wrapping.ts');
    const wraps = themes
      .filter((t) => t.wrap !== 'chest')
      .flatMap(({ wrap }) => {
        const { root, lid } = packageModel(wrap);
        const scene = new T.Scene();
        lightStage(scene);
        scene.add(root);
        root.rotation.set(
          wrap === 'steamer' ? 0.5 : 0.265,
          wrap === 'steamer' ? 0.14 : -0.32,
          0
        );
        renderer.render(scene, camera);
        const closed = renderer.domElement.toDataURL();
        openLid(lid, wrap, 1);
        root.rotation.set(wrap === 'steamer' ? 0.59 : 0.425, 0.11, 0);
        renderer.render(scene, camera);
        return [
          [wrap, closed],
          ['open-' + wrap, renderer.domElement.toDataURL()],
        ];
      });
    if (wrapsOnly) return wraps;
    const boxes = [0, 1, 2].flatMap((i) => {
      const { root, lid } = chest(i);
      const scene = new T.Scene();
      lightStage(scene);
      root.rotation.set(0.29, i === 2 ? -0.28 : 0.28, 0);
      scene.add(root);
      renderer.render(scene, camera);
      const closed = renderer.domElement.toDataURL();
      root.rotation.set(0.425, 0.11, 0);
      root.scale.setScalar(0.87);
      root.position.y = -0.23;
      lid.rotation.x = -2.56;
      renderer.render(scene, camera);
      return [
        ['chest-' + i, closed],
        ['open-' + i, renderer.domElement.toDataURL()],
      ];
    });
    return [
      ...wraps,
      ...boxes,
      ...gifts.map((t) => {
        const model = makeToy(t),
          s = new T.Scene();
        s.add(model.group);
        model.group.rotation.x = 0.115;
        renderer.render(s, camera);
        return [t.id, renderer.domElement.toDataURL()];
      }),
    ];
  }, process.argv.includes('--wraps-only'));
  for (const [id, url] of data) {
    if (
      process.argv.includes('--only') &&
      !process.argv.slice(process.argv.indexOf('--only') + 1).includes(id)
    )
      continue;
    if (
      process.argv.includes('--new-rares') &&
      !['eclipse', 'noel', 'aurora', 'sakura', 'holly'].includes(id)
    )
      continue;
    if (id.startsWith('open-') || id === 'christmas' || id === 'steamer') {
      await sharp(Buffer.from(url.split(',')[1], 'base64'))
        .resize(320)
        .webp({ quality: 90 })
        .toFile('public/toys/' + id + '.webp');
      continue;
    }
    if (process.argv.includes('--open-only')) continue;
    const img = sharp(Buffer.from(url.split(',')[1], 'base64'));
    await img
      .clone()
      .webp({ quality: 88 })
      .toFile('public/toys/' + id + '.webp');
    await img
      .clone()
      .resize(172)
      .webp({ quality: 90 })
      .toFile('public/toys/' + id + '-sm.webp');
  }
} finally {
  await b.close();
  await server.close();
}
