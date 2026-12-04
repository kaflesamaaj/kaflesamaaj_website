/**
 * Imports the content migrated from the old kaflesamaj.com (content/seed/*.json)
 * into Sanity: uploads every image/file and creates all documents.
 *
 *   npm run seed                      # into NEXT_PUBLIC_SANITY_DATASET (.env)
 *   npm run seed -- --dataset production    # into another dataset
 *   npm run seed -- --dry-run         # build documents, upload nothing
 *   npm run seed -- --force           # overwrite documents that already exist
 *
 * Needs SANITY_API_WRITE_TOKEN (an Editor token) in .env.
 *
 * People and committees (people.json, committees.json) are NOT imported here:
 * they live in the Kafle Banshabali. See scripts/banshabali/ (npm run banshabali:import).
 *
 * Safe to re-run: documents have fixed ids and are only created when missing
 * (unless --force), and assets are matched by their original URL so nothing
 * is uploaded twice.
 */
import {readFileSync, existsSync} from "node:fs";
import {basename} from "node:path";
import {createClient, type SanityClient} from "@sanity/client";
import type {Localized, PortableText, SeedAlbum, SeedDocument, SeedImage, SeedPage, SeedPost, SeedSettings} from "../content/types";

if (existsSync(".env")) process.loadEnvFile(".env");

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const option = (name: string) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 ? args[i + 1] : undefined;
};

const DRY_RUN = flag("dry-run");
const FORCE = flag("force");
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = option("dataset") ?? process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;
const SOURCE = "kaflesamaj.com";

if (!projectId || !dataset) fail("Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET in .env");
if (!DRY_RUN && !token) fail("Set SANITY_API_WRITE_TOKEN in .env (sanity.io/manage → API → Tokens → Editor)");

const client: SanityClient = createClient({projectId, dataset, token, apiVersion: "2026-11-01", useCdn: false});

function fail(message: string): never {
    console.error(`\n✖ ${message}\n`);
    process.exit(1);
}

const read = <T>(name: string): T => JSON.parse(readFileSync(new URL(`../content/seed/${name}.json`, import.meta.url), "utf8")) as T;

const seed = {
    settings: read<SeedSettings>("settings"),
    pages: read<SeedPage[]>("pages"),
    posts: read<SeedPost[]>("posts"),
    documents: read<SeedDocument[]>("documents"),
    albums: read<SeedAlbum[]>("albums"),
};

// ─── Assets ────────────────────────────────────────────────────────────

type AssetKind = "image" | "file";
const assetIds = new Map<string, string>(); // `${kind}:${url}` → asset _id

async function loadExistingAssets() {
    if (DRY_RUN) return;
    const existing = await client.fetch<{_id: string; _type: string; url: string}[]>(
        `*[_type in ["sanity.imageAsset", "sanity.fileAsset"] && source.name == $source]{_id, _type, "url": source.url}`,
        {source: SOURCE},
    );
    for (const a of existing) assetIds.set(`${a._type === "sanity.imageAsset" ? "image" : "file"}:${a.url}`, a._id);
    console.log(`  ${existing.length} assets already in "${dataset}"`);
}

/** Collect every asset URL first so uploads can run in parallel. */
const wanted = new Map<string, {kind: AssetKind; url: string}>();
const want = (kind: AssetKind, url: string) => wanted.set(`${kind}:${url}`, {kind, url});

async function uploadAll() {
    const todo = [...wanted.values()].filter((a) => !assetIds.has(`${a.kind}:${a.url}`));
    console.log(`  ${todo.length} assets to upload`);
    if (DRY_RUN) {
        for (const a of todo) assetIds.set(`${a.kind}:${a.url}`, `${a.kind}-dryrun`);
        return;
    }
    let done = 0;
    const failed: string[] = [];
    const worker = async () => {
        for (let a = todo.shift(); a; a = todo.shift()) {
            try {
                const res = await fetch(a.url);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const buffer = Buffer.from(await res.arrayBuffer());
                const asset = await client.assets.upload(a.kind, buffer, {
                    filename: decodeURIComponent(basename(new URL(a.url).pathname)),
                    source: {name: SOURCE, id: a.url, url: a.url},
                });
                assetIds.set(`${a.kind}:${a.url}`, asset._id);
                process.stdout.write(`\r  uploaded ${++done}`);
            } catch (error) {
                failed.push(`${a.url} (${(error as Error).message})`);
            }
        }
    };
    await Promise.all(Array.from({length: 4}, worker));
    console.log("");
    if (failed.length) console.warn(`  ⚠ ${failed.length} assets failed and will be left out:\n    ${failed.join("\n    ")}`);
}

const ref = (kind: AssetKind, url: string) => {
    const id = assetIds.get(`${kind}:${url}`);
    return id ? {_type: "reference", _ref: id} : undefined;
};

// ─── Value converters ──────────────────────────────────────────────────

const loc = <T>(v?: Localized<T> | null) => (v ? {ne: v.ne, ...(v.en !== undefined && v.en !== "" ? {en: v.en} : {})} : undefined);
const slug = (current: string) => ({_type: "slug", current});

function image(img: SeedImage | undefined, extra: Record<string, unknown> = {}) {
    if (!img) return undefined;
    want("image", img.url);
    return () => {
        const asset = ref("image", img.url);
        return asset ? {_type: "localeImage", asset, ...(img.alt ? {alt: loc(img.alt)} : {}), ...extra} : undefined;
    };
}

function file(url: string) {
    want("file", url);
    return () => {
        const asset = ref("file", url);
        return asset ? {_type: "file", asset} : undefined;
    };
}

function body(value?: Localized<PortableText>) {
    if (!value) return undefined;
    for (const lang of Object.values(value)) for (const b of lang ?? []) if (b._type === "image") want("image", b.url);
    const convert = (blocks?: PortableText) =>
        blocks?.flatMap((b): Record<string, unknown>[] => {
            if (b._type !== "image") return [{...b, markDefs: b.markDefs ?? []}];
            const asset = ref("image", b.url);
            return asset ? [{_type: "image", _key: b._key, asset, ...(b.alt ? {alt: loc(b.alt)} : {})}] : [];
        });
    return () => ({ne: convert(value.ne) ?? [], ...(value.en?.length ? {en: convert(value.en)} : {})});
}

/** Resolve the deferred asset references (functions) after uploading, and drop empty fields. */
function resolve(value: unknown): unknown {
    if (typeof value === "function") return resolve(value());
    if (Array.isArray(value)) return value.map(resolve).filter((v) => v !== undefined);
    if (value && typeof value === "object") {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(value)) {
            const r = resolve(v);
            if (r !== undefined && r !== null && r !== "") out[k] = r;
        }
        return out;
    }
    return value;
}

// ─── Documents ─────────────────────────────────────────────────────────

const s = seed.settings;

const documents: Record<string, unknown>[] = [
    {
        _id: "siteSettings",
        _type: "siteSettings",
        title: loc(s.title),
        description: loc(s.description),
        email: s.email,
        phones: s.phones,
        address: loc(s.address),
        facebookUrl: s.facebookUrl,
        bank: {bankName: loc(s.bank.bankName), branch: loc(s.bank.branch), accountName: loc(s.bank.accountName), accountNumber: s.bank.accountNumber},
    },
    ...seed.pages.map((p) => ({_id: `page-${p.slug}`, _type: "page", title: loc(p.title), slug: slug(p.slug), excerpt: loc(p.excerpt), mainImage: image(p.mainImage), body: body(p.body)})),
    ...seed.posts.map((p) => ({
        _id: `post-${p.slug}`,
        _type: "post",
        title: loc(p.title),
        slug: slug(p.slug),
        postType: p.postType,
        publishedAt: p.publishedAt,
        author: p.author,
        mainImage: image(p.mainImage),
        excerpt: loc(p.excerpt),
        body: body(p.body),
        attachments: p.attachments.map((a, i) => ({_type: "attachment", _key: `a${i}`, title: loc(a.title), file: file(a.url)})),
    })),
    ...seed.documents.map((d) => ({
        _id: `publication-${d.slug}`,
        _type: "publication",
        title: loc(d.title),
        slug: slug(d.slug),
        category: d.category,
        description: loc(d.description),
        publishedAt: d.publishedAt?.slice(0, 10),
        cover: image(d.cover),
        file: file(d.fileUrl),
    })),
    ...seed.albums.map((a) => ({
        _id: `album-${a.slug}`,
        _type: "album",
        title: loc(a.title),
        slug: slug(a.slug),
        date: a.date?.slice(0, 10),
        cover: image(a.cover),
        images: a.images.map((img, i) => image(img, {_key: `i${i}`})),
    })),
];

// ─── Run ───────────────────────────────────────────────────────────────

console.log(`\nSeeding ${projectId}/${dataset}${DRY_RUN ? " (dry run)" : ""}${FORCE ? " (force overwrite)" : ""}`);
await loadExistingAssets();
await uploadAll();

const resolved = documents.map((d) => resolve(d) as {_id: string; _type: string});
const counts = resolved.reduce<Record<string, number>>((acc, d) => ({...acc, [d._type]: (acc[d._type] ?? 0) + 1}), {});
console.log(`  documents: ${Object.entries(counts).map(([t, n]) => `${n} ${t}`).join(", ")}`);

if (DRY_RUN) {
    console.log("\nDry run: nothing written. Example document:\n", JSON.stringify(resolved.find((d) => d._type === "post"), null, 2).slice(0, 1500));
    process.exit(0);
}

const ORDER = ["siteSettings", "page", "post", "publication", "album"];
resolved.sort((a, b) => ORDER.indexOf(a._type) - ORDER.indexOf(b._type));
for (let i = 0; i < resolved.length; i += 50) {
    const tx = client.transaction();
    for (const doc of resolved.slice(i, i + 50)) {
        if (FORCE) tx.createOrReplace(doc);
        else tx.createIfNotExists(doc);
    }
    await tx.commit({visibility: "async"});
    process.stdout.write(`\r  written ${Math.min(i + 50, resolved.length)}/${resolved.length}`);
}
console.log(`\n\n✔ Done. Open /studio to review, and remember to publish the webhook (see app/api/revalidate/route.ts).\n`);
