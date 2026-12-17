// YouTube helpers: load the IFrame Player API once, and read a video ID from a URL.

let apiPromise = null;

// Resolves with window.YT when the IFrame Player API is ready.
export function loadYouTubeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.head.appendChild(script);
  });
  return apiPromise;
}

// Supports: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/shorts/ID,
// youtube.com/embed/ID, m.youtube.com/..., or a bare 11-character ID.
export function parseYouTubeId(input) {
  const text = (input ?? '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(text)) return text;

  let url;
  try {
    url = new URL(text.startsWith('http') ? text : `https://${text}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\./, '');
  let id = null;
  if (host === 'youtu.be') {
    id = url.pathname.slice(1);
  } else if (host.endsWith('youtube.com')) {
    id = url.searchParams.get('v');
    if (!id) {
      const match = url.pathname.match(/^\/(shorts|embed|live)\/([^/?#]+)/);
      id = match?.[2] ?? null;
    }
  }
  id = id?.slice(0, 11) ?? null;
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

export function thumbnailUrl(youtubeId) {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}
