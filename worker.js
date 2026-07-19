/**
 * assets-gateway — Cloudflare Worker
 * Sirve assets de R2 con token de acceso opcional.
 *
 * - Sin token: acceso público (para imágenes en Obsidian)
 * - Con token válido (?k=...): acceso a cualquier archivo
 * - Sin token en archivo "protegido": 403
 *
 * Archivos protegidos: PDFs
 */

const PROTECTED_EXTENSIONS = [".pdf"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const token = url.searchParams.get("k");
    const pathname = url.pathname;
    const ext = pathname.slice(pathname.lastIndexOf(".")).toLowerCase();

    const isProtected = PROTECTED_EXTENSIONS.includes(ext);

    if (isProtected && token !== env.ASSET_TOKEN) {
      return new Response("Forbidden", { status: 403 });
    }

    // Strip query params before fetching from R2
    const key = pathname.slice(1); // remove leading /
    const object = await env.ASSETS_BUCKET.get(key);

    if (!object) {
      return new Response("Not Found", { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("cache-control", "public, max-age=31536000");

    return new Response(object.body, { headers });
  },
};
