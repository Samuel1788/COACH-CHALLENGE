import { useEffect, useRef, useState } from 'react';
import { loadYouTubeAPI } from './youtube.js';

// YouTube player for the admin editor: plays the WHOLE video (the admin
// needs to look around), reports the current time and length, and when
// `loop` is set ({ start, end }) repeats only that part = "Preview clip".
export function useEditorPlayer(youtubeId, initialTime = 0, loop = null) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const loopRef = useRef(loop);
  loopRef.current = loop;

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

      // 10× a second: current time for the timeline + preview loop.
      timer = setInterval(() => {
        const p = playerRef.current;
        if (!p?.getCurrentTime) return;
        const t = p.getCurrentTime();
        const range = loopRef.current;
        if (range && (t >= range.end || t < range.start - 0.3)) p.seekTo(range.start, true);
        setTime(t);
        const d = p.getDuration?.();
        if (d) setDuration((old) => (old === d ? old : d));
      }, 100);
    });

    return () => {
      cancelled = true;
      clearInterval(timer);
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
    play() { p()?.playVideo(); },
    seek(t) {
      if (!p()) return;
      p().seekTo(t, true);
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
