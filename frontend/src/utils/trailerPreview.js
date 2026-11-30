export function getTrailerPreviewUrl(url = "") {
  if (!url) return "";

  try {
    const trailerUrl = new URL(url);
    const hostname = trailerUrl.hostname.replace(/^www\./, "");
    let youtubeId = "";

    if (hostname === "youtu.be") {
      youtubeId = trailerUrl.pathname.split("/").filter(Boolean)[0] || "";
    } else if (hostname.includes("youtube.com")) {
      const pathParts = trailerUrl.pathname.split("/").filter(Boolean);
      if (trailerUrl.pathname === "/watch") {
        youtubeId = trailerUrl.searchParams.get("v") || "";
      } else if (pathParts[0] === "shorts" || pathParts[0] === "embed") {
        youtubeId = pathParts[1] || "";
      }
    }

    if (youtubeId) {
      trailerUrl.hostname = "www.youtube-nocookie.com";
      trailerUrl.pathname = `/embed/${youtubeId}`;
    }

    trailerUrl.searchParams.set("autoplay", "1");
    trailerUrl.searchParams.set("mute", "0");
    trailerUrl.searchParams.set("controls", "0");
    trailerUrl.searchParams.set("playsinline", "1");
    trailerUrl.searchParams.set("rel", "0");
    trailerUrl.searchParams.set("modestbranding", "1");
    trailerUrl.searchParams.set("iv_load_policy", "3");
    trailerUrl.searchParams.set("disablekb", "1");
    trailerUrl.searchParams.set("fs", "0");
    trailerUrl.searchParams.set("showinfo", "0");
    trailerUrl.searchParams.set("enablejsapi", "1");
    if (typeof window !== "undefined" && window.location?.origin) {
      trailerUrl.searchParams.set("origin", window.location.origin);
    }
    return trailerUrl.toString();
  } catch {
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}autoplay=1&mute=0&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&showinfo=0&enablejsapi=1`;
  }
}
