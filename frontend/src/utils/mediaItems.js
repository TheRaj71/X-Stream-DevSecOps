export function getMediaItemKey(item) {
  if (!item) return "";

  const mediaType = item.media_type || item.type || "media";
  const stableId = item.tmdb_id || item.id || item._id;
  if (stableId !== undefined && stableId !== null && stableId !== "") {
    return `${mediaType}:${stableId}`;
  }

  return [
    mediaType,
    item.title || item.name || "",
    item.release_year || "",
  ].join(":").toLowerCase();
}

export function dedupeMediaItems(items) {
  if (!Array.isArray(items)) return [];

  const seen = new Set();
  return items.filter((item) => {
    const key = getMediaItemKey(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
