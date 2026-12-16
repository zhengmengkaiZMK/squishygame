# Squishy Studio

The public page is `/create`. Private and shared toys use fragments on that page. The API checks ownership or a live sharing code on every preview and model request. Hiding a link cannot recall copies that someone already downloaded.

## Release

1. Set up a private R2 bucket named `squishy-studio-private` in the Workers account. Leave public access disabled. The `STUDIO` binding and two-minute scheduled handler are configured in `wrangler.jsonc`.
2. Apply the D1 migration before deploying the Worker. It creates the Studio order ledger, generation jobs and cleanup outbox. Use `pnpm db:migrate:local` for local testing and `pnpm db:migrate:remote` for production.
3. Set the Worker secret `STUDIO_FAL_KEY` separately from any template AI keys. For local development put the secret in the ignored `.env.local`. Use a dedicated fal.ai account or key with a spending limit. Never prefix this key with VITE.
4. Check the Stripe checkout and webhook secrets and the site's configured base URL. The existing signed Advent webhook handles Studio checkout completion, expiration and full refunds. The product identifier is `squishy-studio`. A paid USD 9.90 session grants three credits. A used credit stays spent after toy deletion.
5. In `/admin/studio` the first verified administrator can claim two test credits once per installation. This action makes no model calls. Select a reference in the admin photo selector on `/create#make`. Each Generate click can incur provider charges for one image and one mesh. Verify the preview, the 3D result, slow and classic play, rotation and hands before publishing a sample. Publishing a sample permits sales when Stripe and fal.ai are configured. Revoking the last published sample disables new checkout sessions. Existing customers retain their credits.
6. Check deployment logs for scheduled runs. The progress screen also advances pending jobs. The queue retries polling, never an ambiguous generation POST. Jobs older than 30 minutes are failed and their credit is released. R2 cleanup runs asynchronously. Costs in the dashboard estimate submitted requests in ten-thousandths of USD and may differ from invoices.

## Photos and test data

The browser flattens photos into a square JPEG without EXIF metadata and only sends them to the Worker after confirmation. During sign-in or checkout a resized draft stays in session storage in the same tab. The draft is removed on return and ignored after 30 minutes. The Worker passes the input to fal.ai and stores only the generated JPEG and GLB. Check the provider's retention settings before launch.

Two reference files are resized from Wikimedia Commons under CC0.

- [Orange cat PHOTO by stefygo54](https://commons.wikimedia.org/wiki/File:Orange_cat_PHOTO.jpg)
- [Strawberry on white background by Joselodos](https://commons.wikimedia.org/wiki/File:Strawberry_on_white_background.jpg)

The other handmade examples reuse the shop reference assets. Only use photos cleared for processing and publication for paid model trials. The local test suite uses a generated sphere fixture and mocked provider responses. No live model credentials are needed.

## Reading the admin report

Shared toys counts currently active links. Opens counts successful play-code lookups including repeat visits. Referred orders counts paid packs when the customer entered Studio from a shared toy in the same tab, and the code was still live and belonged to someone else at checkout. The report excludes refunds from pack revenue. Model costs are estimates for submitted requests, not net profit.

[Desktop preview](squishy/studio-desktop.png) · [Mobile preview](squishy/studio-mobile.png)
