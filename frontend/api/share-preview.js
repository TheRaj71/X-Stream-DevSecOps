const DEFAULT_SITE_NAME = "Xstream";
const DEFAULT_IMAGE = "/android-chrome-512x512.png";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const getAbsoluteUrl = (request, pathOrUrl = "") => {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const host = request.headers["x-forwarded-host"] || request.headers.host;
  const protocol = request.headers["x-forwarded-proto"] || "https";
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${protocol}://${host}${path}`;
};

const buildPreviewTags = ({ title, imageUrl, pageUrl }) => {
  const safeTitle = escapeHtml(title);
  const safeImageUrl = escapeHtml(imageUrl);
  const safePageUrl = escapeHtml(pageUrl);

  return `
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeTitle}" />
    <meta property="og:image" content="${safeImageUrl}" />
    <meta property="og:image:secure_url" content="${safeImageUrl}" />
    <meta property="og:url" content="${safePageUrl}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeTitle}" />
    <meta name="twitter:image" content="${safeImageUrl}" />
  `;
};

const fetchMedia = async (id) => {
  const backendUrl =
    process.env.VITE_BASE_URL ||
    process.env.BACKEND_URL ||
    "https://x-stream-backend-yqsc.onrender.com"

  try {
    const response = await fetch(`${backendUrl}/api/id/${encodeURIComponent(id)}`, {
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return null;
    return response.json();
  } catch (error) {
    console.error("Unable to fetch media preview data:", error);
    return null;
  }
};

export default async function handler(request, response) {
  const { id, kind = "movie" } = request.query;

  if (!id) {
    response.status(400).send("Missing media id");
    return;
  }

  try {
    const media = await fetchMedia(id);
    const mediaTitle = media?.title || DEFAULT_SITE_NAME;
    const title = `Watch "${mediaTitle}" on ${DEFAULT_SITE_NAME}`;
    const imageUrl = getAbsoluteUrl(request, media?.poster || media?.backdrop || DEFAULT_IMAGE);
    const pagePath = kind === "series" ? `/ser/${id}` : `/mov/${id}`;
    const pageUrl = getAbsoluteUrl(request, pagePath);
    const previewTags = buildPreviewTags({ title, imageUrl, pageUrl });
    const safeTitle = escapeHtml(title);
    const safePageUrl = escapeHtml(pageUrl);
    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${safeTitle}</title>
    <link rel="canonical" href="${safePageUrl}" />
    ${previewTags}
  </head>
  <body>
    <a href="${safePageUrl}">${safeTitle}</a>
  </body>
</html>`;

    response.setHeader("Content-Type", "text/html; charset=utf-8");
    response.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600");
    response.status(200).send(html);
  } catch (error) {
    console.error("Share preview failed:", error);
    response.status(500).send("Unable to render share preview");
  }
}
