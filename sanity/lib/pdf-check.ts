/**
 * Will this PDF open quickly in the site's reader (components/pdf-reader.tsx)?
 *
 * PDF.js opens a document only after it has reached its last page through the
 * page tree. When the tree is one flat list and the page objects are loose
 * in a classic (uncompressed) xref file, as ReportLab writes them, each page
 * object sits between that page's images, so reaching the last page means
 * downloading most of the file. Files with object streams (an xref stream) or
 * a nested page tree open after a few hundred KB.
 *
 * Reads a few KB with range requests. Returns a warning, or null when the file
 * looks fine or its structure isn't one this check understands.
 */

const MIN_BYTES = 50e6; // small files open fast whatever their structure
const MIN_PAGES = 200;

export async function pdfWebWarning(url: string, size: number): Promise<string | null> {
    if (!size || size < MIN_BYTES) return null;
    const read = async (from: number, length: number) => {
        const res = await fetch(url, {headers: {Range: `bytes=${from}-${Math.min(size, from + length) - 1}`}});
        if (res.status !== 206) throw new Error(`range request: ${res.status}`);
        return new TextDecoder("latin1").decode(await res.arrayBuffer());
    };
    try {
        const tail = await read(Math.max(0, size - 4096), 4096);
        const startxref = Number(/startxref\s+(\d+)\s+%%EOF\s*$/.exec(tail)?.[1]);
        if (!Number.isFinite(startxref)) return null;
        const head = await read(startxref, 64);
        if (!head.startsWith("xref")) return null; // xref stream: objects are packed in object streams
        if (/\/Prev\s/.test(tail)) return null; // incremental updates: not worth parsing here

        const section = /^xref\s+(\d+)\s+(\d+)\s*\r?\n/.exec(head);
        if (!section) return null;
        const [first, count] = [Number(section[1]), Number(section[2])];
        const entries = startxref + section[0].length;
        const offsetOf = async (id: number) => {
            if (id < first || id >= first + count) throw new Error("object outside the first xref section");
            return Number((await read(entries + (id - first) * 20, 20)).slice(0, 10));
        };
        const object = async (id: number, length: number) => read(await offsetOf(id), length);

        const root = Number(/\/Root\s+(\d+)\s+0\s+R/.exec(tail)?.[1]);
        const pagesId = Number(/\/Pages\s+(\d+)\s+0\s+R/.exec(await object(root, 2048))?.[1]);
        const pages = await object(pagesId, 64 * 1024);
        const pageCount = Number(/\/Count\s+(\d+)/.exec(pages)?.[1]);
        const kids = /\/Kids\s*\[([^\]]*)\]/.exec(pages)?.[1].match(/\d+\s+0\s+R/g)?.length ?? 0;
        if (pageCount < MIN_PAGES || kids !== pageCount) return null; // nested page tree: PDF.js skips whole branches

        return (
            `This PDF isn't optimized for web reading (${pageCount} pages in one flat list, no object streams): ` +
            `readers would download most of its ${Math.round(size / 1e6)} MB before the first page shows. ` +
            "Re-export it with object streams, e.g. `qpdf --object-streams=generate in.pdf out.pdf`, then upload that file."
        );
    } catch (error) {
        console.warn("[pdf-check]", error);
        return null;
    }
}
