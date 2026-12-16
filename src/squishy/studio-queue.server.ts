import { env } from 'cloudflare:workers';
import { checkGlb } from './studio-glb';
import type { Creation, Finish } from './studio';

const queue = 'https://queue.fal.run/fal-ai/';
export const configured = () => !!process.env.STUDIO_FAL_KEY && !!env.STUDIO;
// Workers rejects redirect: 'error'. Use manual throughout so 3xx fails the
// response.ok check without forwarding credentials or photos.
// The read-only pricing endpoint accepts standard API keys and submits no jobs.
export async function studioKeyStatus() {
  if (!configured()) return 'missing';
  try {
    const check = await fetch(
      'https://api.fal.ai/v1/models/pricing?endpoint_id=fal-ai%2Fnano-banana%2Fedit',
      {
        headers: { Authorization: 'Key ' + process.env.STUDIO_FAL_KEY?.trim() },
        redirect: 'manual',
        signal: AbortSignal.timeout(6000),
      }
    );
    await check.body?.cancel();
    if (check.status === 401 || check.status === 403) return 'rejected';
    return check.ok ? 'ok' : 'unavailable';
  } catch {
    return 'unavailable';
  }
}
type Task = Creation & { remote: string };
const prompt =
  'Render exactly one original kawaii squishy stress toy based on the main subject in this photo. Preserve defining colors, markings, hair and accessories. Turn a person into a clothed chibi toy. Round, plump, single fused silhouette, tiny attached limbs, soft pastel silicone, shiny black bead eyes, a tiny smile and rosy cheeks. All features molded onto one solid, no detached parts. CRITICAL: the toy must be one single fully solid, watertight volume with a completely closed, uninterrupted surface — absolutely no holes, cracks, splits, broken or chipped edges, missing pieces, hollow cavities, gaps or see-through openings anywhere on the body; every limb, hair strand and accessory firmly fused to the body with no space between them; the back of the toy is a plain smooth closed shell, and the entire silhouette stays connected and intact like one seamless molded piece of soft vinyl. Full toy, front view, centered, entirely visible, pure white background, no cast shadow, no text, no base, no hands.';
class Rejected extends Error {}
async function fal(path: string, body?: unknown) {
  if (!configured() || !/^[\w./-]+$/.test(path)) throw new Rejected();
  const response = await fetch(queue + path, {
    method: body ? 'POST' : 'GET',
    redirect: 'manual',
    signal: AbortSignal.timeout(18000),
    headers: {
      Authorization: 'Key ' + process.env.STUDIO_FAL_KEY?.trim(),
      'Content-Type': 'application/json',
      'X-Fal-Store-IO': '0',
      'X-Fal-Object-Lifecycle-Preference':
        '{"expiration_duration_seconds":3600}',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if ([400, 401, 403, 422].includes(response.status)) throw new Rejected();
  if (!response.ok) throw Error('provider');
  return response.json() as Promise<{
    request_id?: string;
    status?: string;
    error?: unknown;
    images?: { url: string }[];
    model_glb?: { url: string };
  }>;
}
async function submit(path: string, body: unknown) {
  const { request_id: id } = await fal(path, body);
  if (!id || !/^[\w-]{1,128}$/.test(id)) throw new Rejected();
  return id;
}
async function file(raw: string | undefined, model: boolean) {
  if (!raw) throw new Rejected();
  const url = new URL(raw);
  if (url.protocol !== 'https:' || !/(^|\.)fal\.media$/.test(url.hostname))
    throw new Rejected();
  const r = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok || !r.body) throw Error('download');
  const limit = (model ? 12 : 5) * 1024 * 1024;
  if (Number(r.headers.get('content-length')) > limit) throw new Rejected();
  const bytes = await r.arrayBuffer();
  if (bytes.byteLength > limit) throw new Rejected();
  if (model) {
    try {
      checkGlb(bytes);
    } catch {
      throw new Rejected();
    }
  } else if (new DataView(bytes).getUint16(0) !== 0xffd8) throw new Rejected();
  return bytes;
}
async function fail(id: string, reason: string) {
  await env.DB.prepare(
    "UPDATE studio_job SET state='failed',remote=NULL,problem=? WHERE id=? AND state IN ('sending','styling','modeling')"
  )
    .bind(reason, id)
    .run();
}
export async function beginStudio(id: string, image: string, finish: Finish) {
  try {
    const remote = await submit('nano-banana/edit', {
      image_urls: [image],
      prompt: prompt + ' Finish: ' + finish + '.',
      output_format: 'jpeg',
      num_images: 1,
      limit_generations: true,
      aspect_ratio: '1:1',
    });
    await env.DB.prepare(
      "UPDATE studio_job SET state='styling',remote=?,cost=398 WHERE id=? AND state='sending'"
    )
      .bind(remote, id)
      .run();
  } catch {
    await fail(id, 'upload');
  }
}
async function advance(job: Task) {
  const image = job.state === 'styling';
  const path =
    (image ? 'nano-banana' : 'trellis-2') + '/requests/' + job.remote;
  try {
    const status = await fal(path + '/status');
    if (status.error) throw new Rejected();
    if (status.status !== 'COMPLETED') return;
    const result = await fal(path);
    if (image) {
      const url = result.images?.[0]?.url;
      const preview = await file(url, false);
      await env.STUDIO.put(job.id + '.jpg', preview);
      // Commit the handoff before submitting a second billable request. Never retry a POST on an ambiguous failure.
      const lock = await env.DB.prepare(
        "UPDATE studio_job SET state='sending' WHERE id=? AND state='styling'"
      )
        .bind(job.id)
        .run();
      if (!lock.meta.changes) return;
      try {
        const remote = await submit('trellis-2', {
          image_url: url,
          resolution: 1024,
          texture_size: 1024,
          decimation_target: 35000,
        });
        await env.DB.prepare(
          "UPDATE studio_job SET state='modeling',remote=?,lease=0,cost=3398 WHERE id=? AND state='sending'"
        )
          .bind(remote, job.id)
          .run();
      } catch {
        await fail(job.id, 'handoff');
      }
    } else {
      const model = await file(result.model_glb?.url, true);
      await env.STUDIO.put(job.id + '.glb', model);
      await env.DB.prepare(
        "UPDATE studio_job SET state='ready',remote=NULL WHERE id=? AND state='modeling'"
      )
        .bind(job.id)
        .run();
    }
  } catch (error) {
    if (error instanceof Rejected) await fail(job.id, job.state);
    // Transient GET errors are retried after the lease expires.
  }
}
export async function runStudio(owner?: string) {
  const db = env.DB;
  if (!owner) {
    await db
      .prepare(
        "UPDATE studio_job SET state='failed',remote=NULL,problem='timeout' WHERE state IN ('sending','styling','modeling') AND created_at<unixepoch()-1800"
      )
      .run();
    const { results } = await db
      .prepare('SELECT id FROM studio_cleanup LIMIT 50')
      .all<{ id: string }>();
    if (results.length) {
      await env.STUDIO.delete(
        results.flatMap(({ id }) => [id + '.glb', id + '.jpg'])
      );
      await db.batch(
        results.map(({ id }) =>
          db.prepare('DELETE FROM studio_cleanup WHERE id=?').bind(id)
        )
      );
    }
  }
  if (!configured()) return;
  const { results } = await db
    .prepare(`UPDATE studio_job SET lease=unixepoch()+65 WHERE id IN
 (SELECT id FROM studio_job WHERE state IN ('styling','modeling') AND lease<=unixepoch() AND (? IS NULL OR user_id=?) ORDER BY lease LIMIT 5) RETURNING id,state,remote`)
    .bind(owner ?? null, owner ?? null)
    .all<Task>();
  await Promise.all(
    results.map(async (job) => {
      await advance(job);
      await db
        .prepare(
          'UPDATE studio_job SET lease=unixepoch()+8 WHERE id=? AND state=?'
        )
        .bind(job.id, job.state)
        .run();
    })
  );
}
