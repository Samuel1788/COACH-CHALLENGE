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

// size: 'hq' (480×360, feed) or 'mq' (320×180, admin list)
export function thumbnailUrl(youtubeId, size = 'hq') {
  return `https://i.ytimg.com/vi/${youtubeId}/${size}default.jpg`;
}

// Player settings shared by the feed and the admin editor:
// no YouTube controls, muted (browsers only autoplay muted video),
// playsinline (iPhone plays inside the page, not fullscreen).
export function playerVars({ autoplay, start }) {
  return {
    autoplay: autoplay ? 1 : 0,
    mute: 1,
    playsinline: 1,
    controls: 0,
    rel: 0,
    fs: 0,
    disablekb: 1,
    iv_load_policy: 3,
    modestbranding: 1,
    start: Math.floor(start),
  };
}
