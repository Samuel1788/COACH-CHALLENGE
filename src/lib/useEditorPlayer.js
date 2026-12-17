import { useEffect, useRef, useState } from 'react';
import { loadYouTubeAPI } from './youtube.js';

const SCRUB_EVERY = 200; // ms – while dragging, jump at most 5× a second

// YouTube player for the admin editor: plays the WHOLE video (the admin
// needs to look around) and reports the current time and length.
// While the admin drags on the timeline, `scrub` pauses the video and
// jumps only a few times a second – every jump makes YouTube load data,
// so jumping on every finger move made the video stutter.
export function useEditorPlayer(youtubeId, initialTime = 0) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const scrubRef = useRef({ active: false, last: 0, timer: null, target: 0 });
  // After a jump YouTube may still report the old time while it loads –
  // keep showing the target for a moment so the white line does not jump back.
  const pendingRef = useRef(null); // { t, until }

  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(initialTime);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [rates, setRates] = useState([1]);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (!youtubeId) return undefined;
    let cancelled = false;
    let timer;
    const host = hostRef.current;
    const target = document.createElement('div');
    host.appendChild(target);
    const scrub = scrubRef.current;

    loadYouTubeAPI().then((YT) => {
      if (cancelled) return;
      playerRef.current = new YT.Player(target, {
        videoId: youtubeId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1, mute: 1, playsinline: 1, controls: 0, rel: 0, fs: 0,
          disablekb: 1, iv_load_policy: 3, modestbranding: 1,
          start: Math.floor(initialTime),
        },
        events: {
          onReady: (e) => {
            e.target.mute();
            e.target.playVideo();
            setRates(e.target.getAvailablePlaybackRates?.() ?? [1]);
            setDuration(e.target.getDuration?.() || 0);
            setReady(true);
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.PLAYING) setPlaying(true);
            else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) setPlaying(false);
          },
        },
      });

      // 10× a second: current time for the timeline (not while dragging –
      // then the finger decides where the line is).
      timer = setInterval(() => {
        const p = playerRef.current;
        if (!p?.getCurrentTime || scrub.active) return;
        const now = p.getCurrentTime();
        const pending = pendingRef.current;
        if (pending) {
          if (Math.abs(now - pending.t) > 0.5 && Date.now() < pending.until) return;
          pendingRef.current = null;
        }
        setTime(now);
        const d = p.getDuration?.();
        if (d) setDuration((old) => (old === d ? old : d));
      }, 100);
    });

    return () => {
      cancelled = true;
      clearInterval(timer);
      clearTimeout(scrub.timer);
      playerRef.current?.destroy?.();
      playerRef.current = null;
      host.innerHTML = '';
      setReady(false);
      setPlaying(false);
      setDuration(0);
      setRate(1);
      setMuted(true);
    };
    // initialTime is only the starting point of a newly loaded video
  }, [youtubeId]);

  const p = () => (ready ? playerRef.current : null);

  return {
    hostRef, ready, playing, time, duration, rate, rates, muted,
    toggle() {
      if (!p()) return;
      if (playing) p().pauseVideo();
      else p().playVideo();
    },
    // one jump (buttons)
    seek(t) {
      if (!p()) return;
      p().seekTo(t, true);
      pendingRef.current = { t, until: Date.now() + 3000 };
      setTime(t);
    },
    // finger is moving: show the picture at t, but jump only every 200 ms
    scrub(t) {
      const player = p();
      if (!player) return;
      const s = scrubRef.current;
      if (!s.active) {
        s.active = true;
        player.pauseVideo();
      }
      s.target = t;
      setTime(t);
      const wait = SCRUB_EVERY - (Date.now() - s.last);
      if (wait <= 0) {
        s.last = Date.now();
        player.seekTo(t, true);
      } else if (!s.timer) {
        s.timer = setTimeout(() => {
          s.timer = null;
          s.last = Date.now();
          playerRef.current?.seekTo(s.target, true);
        }, wait);
      }
    },
    // finger lifted: final exact jump, video stays paused on that picture
    endScrub(t) {
      const player = p();
      const s = scrubRef.current;
      clearTimeout(s.timer);
      s.timer = null;
      s.active = false;
      if (!player) return;
      player.seekTo(t, true);
      pendingRef.current = { t, until: Date.now() + 3000 };
      setTime(t);
    },
    setSpeed(r) {
      if (!p()) return;
      const next = rate === r ? 1 : r;
      p().setPlaybackRate(next);
      setRate(next);
    },
    toggleMute() {
      if (!p()) return;
      if (muted) p().unMute();
      else p().mute();
      setMuted(!muted);
    },
  };
}
