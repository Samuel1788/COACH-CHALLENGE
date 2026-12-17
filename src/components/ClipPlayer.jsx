import { useEffect, useRef, useState } from 'react';
import { loadYouTubeAPI, thumbnailUrl } from '../lib/youtube.js';

// Plays only the [start, end] part of a YouTube video, in a loop.
// Renders only the video area. The control row lives outside the scrolling
// feed (fixed at the bottom), so the active player hands its controls up
// through `onController`.
//
// `active`  = this slide is on screen -> play.
// `preload` = this slide is next to the active one -> create the player now,
//             muted and paused at START, so it starts instantly after a swipe.
// Slides further away show only a thumbnail (max. 3 players exist at a time).
// `cropX`   = optional portrait frame chosen by the admin: null = whole video,
//             0..1 = fill the screen height, frame at left (0) .. right (1).
export default function ClipPlayer({ youtubeId, start, end, cropX = null, active, preload, onController }) {
  const hostRef = useRef(null);
  const playerRef = useRef(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false); // has played at least once
  const [userPaused, setUserPaused] = useState(false); // paused by a tap
  const [rate, setRate] = useState(1);
  const [rates, setRates] = useState([1]);
  const [muted, setMuted] = useState(true);

  const mounted = active || preload;
  const cropped = cropX !== null && cropX !== undefined;

  // Create the YouTube player while the slide is active or next to it.
  useEffect(() => {
    if (!mounted) return undefined;
    let cancelled = false;
    let loopTimer;
    const host = hostRef.current;
    const target = document.createElement('div'); // YouTube replaces this with an <iframe>
    host.appendChild(target);

    loadYouTubeAPI().then((YT) => {
      if (cancelled) return;
      playerRef.current = new YT.Player(target, {
        videoId: youtubeId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: activeRef.current ? 1 : 0,
          mute: 1,          // browsers (iOS Safari) only autoplay muted video
          playsinline: 1,   // iPhone: play inside the page, not fullscreen
          controls: 0,
          rel: 0,
          fs: 0,
          disablekb: 1,
          iv_load_policy: 3,
          modestbranding: 1,
          start: Math.floor(start), // preloaded players wait exactly here
        },
        events: {
          onReady: (e) => {
            e.target.mute();
            if (activeRef.current) {
              e.target.seekTo(start, true);
              e.target.playVideo();
            }
            // Note: no seekTo for a preloaded player – on a not-yet-started
            // video seekTo would start playback in the background.
            setRates(e.target.getAvailablePlaybackRates?.() ?? [1]);
            setReady(true);
          },
          onStateChange: (e) => {
            const S = YT.PlayerState;
            if (e.data === S.PLAYING) { setPlaying(true); setStarted(true); }
            else if (e.data === S.PAUSED) setPlaying(false);
            else if (e.data === S.ENDED && activeRef.current) {
              // Clip end = video end: start the loop again.
              e.target.seekTo(start, true);
              e.target.playVideo();
            }
          },
        },
      });

      // Loop the clip (active player only): back to START after END.
      loopTimer = setInterval(() => {
        const p = playerRef.current;
        if (!activeRef.current || !p?.getCurrentTime) return;
        const t = p.getCurrentTime();
        if (t >= end || t < start - 0.5) p.seekTo(start, true);
      }, 150);
    });

    return () => {
      cancelled = true;
      clearInterval(loopTimer);
      playerRef.current?.destroy?.();
      playerRef.current = null;
      host.innerHTML = '';
      setReady(false);
      setPlaying(false);
      setStarted(false);
      setRate(1);
      setMuted(true);
    };
  }, [mounted, youtubeId, start, end]);

  // Swiped onto this slide -> play from START at once; swiped away -> pause
  // and rewind, so it is ready again when the user comes back.
  useEffect(() => {
    const p = playerRef.current;
    if (!ready || !p) return;
    setUserPaused(false);
    if (active) {
      p.seekTo(start, true);
      p.playVideo();
    } else {
      p.pauseVideo();
      p.seekTo(start, true); // paused player stays paused after seekTo
      p.setPlaybackRate(1);
      setRate(1);
    }
  }, [active, ready, start]);

  const player = () => (ready ? playerRef.current : null);

  function togglePlay() {
    const p = player();
    if (!p) return;
    if (playing) p.pauseVideo();
    else p.playVideo();
    setUserPaused(playing);
  }

  function replay() {
    const p = player();
    if (!p) return;
    p.seekTo(start, true);
    p.playVideo();
    setUserPaused(false);
  }

  function setSpeed(r) {
    const p = player();
    if (!p) return;
    const next = rate === r ? 1 : r; // tap again = back to normal speed
    p.setPlaybackRate(next);
    setRate(next);
  }

  function toggleSound() {
    const p = player();
    if (!p) return;
    if (muted) p.unMute();
    else p.mute();
    setMuted(!muted);
  }

  // Give the fixed control bar the current state + actions of this player.
  // Re-sent only when something the bar shows changes (the actions read
  // exactly these values, so they stay up to date).
  useEffect(() => {
    if (active) onController?.({ ready, playing, rate, rates, togglePlay, replay, setSpeed });
  }, [active, ready, playing, rate, rates, onController]);

  return (
    <div
      className={cropped ? 'card-video is-cropped' : 'card-video'}
      style={cropped ? { '--crop-x': cropX } : undefined}
    >
      {/* Everything that shows the picture sits in this frame: the whole card,
          or (portrait frame) a 16:9 box as tall as the card, shifted sideways. */}
      <div className="video-frame">
        {/* Thumbnail covers YouTube's own "play" screen until the clip really runs. */}
        {!started && <img className="video-thumb" src={thumbnailUrl(youtubeId)} alt="" loading="lazy" />}
        <div ref={hostRef} className="yt-host" />
      </div>
      {/* Transparent layer: tap = play/pause; swipes still scroll the feed. */}
      <button type="button" className="video-tap" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} />
      {/* ▶ at once after a pause tap. Otherwise (switching videos, autoplay
          blocked) only after a short delay, so it never flashes during a swipe. */}
      {active && ready && !playing && (
        <span className={userPaused ? 'play-badge' : 'play-badge play-badge-late'} aria-hidden="true">▶</span>
      )}
      {ready && (
        <button type="button" className="sound-btn" onClick={toggleSound} aria-label={muted ? 'Sound on' : 'Sound off'}>
          {muted ? <SoundOffIcon /> : <SoundOnIcon />}
        </button>
      )}
    </div>
  );
}

function SoundOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </svg>
  );
}

function SoundOnIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}
