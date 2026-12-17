import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/AuthContext.jsx';
import ClipPlayer from '../components/ClipPlayer.jsx';
import PlayerControls from '../components/PlayerControls.jsx';
import VoteButtons from '../components/VoteButtons.jsx';
import ResultPopup from '../components/ResultPopup.jsx';
import LoginPrompt from '../components/LoginPrompt.jsx';
import Popup from '../components/Popup.jsx';

// TikTok-style feed: only the video area scrolls (one video per swipe,
// CSS scroll-snap). The control row and FOUL / NO FOUL stay fixed below
// and always belong to the video on screen.
export default function Feed() {
  const { user } = useAuth();
  const feedRef = useRef(null);

  const [videos, setVideos] = useState(null); // null = loading
  const [myVotes, setMyVotes] = useState({}); // videoId -> 'foul' | 'no_foul'
  const [active, setActive] = useState(0);    // index of the card on screen
  const [busyId, setBusyId] = useState(null);
  const [result, setResult] = useState(null); // stats pop-up
  const [askLogin, setAskLogin] = useState(false);
  const [error, setError] = useState('');
  const [controller, setController] = useState(null); // controls of the active player

  // Published videos, newest first.
  useEffect(() => {
    if (!supabase) {
      setVideos([]);
      return;
    }
    supabase
      .from('videos')
      .select('id, youtube_id, start_seconds, end_seconds, crop_x')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(err.message);
        setVideos(data ?? []);
      });
  }, []);

  // Which videos I already voted on (RLS returns only my own votes).
  useEffect(() => {
    if (!supabase || !user) {
      setMyVotes({});
      return;
    }
    supabase
      .from('votes')
      .select('video_id, decision')
      .then(({ data }) => {
        setMyVotes(Object.fromEntries((data ?? []).map((v) => [v.video_id, v.decision])));
      });
  }, [user]);

  // Detect the slide that fills the screen -> only that one plays.
  useEffect(() => {
    const root = feedRef.current;
    if (!root || !videos?.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        });
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll('.slide').forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [videos]);

  const vote = useCallback(async (video, decision) => {
    if (!user) {
      setAskLogin(true);
      return;
    }
    setBusyId(video.id);
    const { data, error: err } = await supabase.rpc('cast_vote', { p_video_id: video.id, p_decision: decision });
    setBusyId(null);
    if (err) {
      setError(err.message);
      return;
    }
    setMyVotes((prev) => ({ ...prev, [video.id]: data.my_decision }));
    setResult(data);
  }, [user]);

  const showStats = useCallback(async (video) => {
    setBusyId(video.id);
    const { data, error: err } = await supabase.rpc('get_vote_result', { p_video_id: video.id });
    setBusyId(null);
    if (err) setError(err.message);
    else if (data) setResult(data);
  }, []);

  function nextVideo() {
    setResult(null);
    const root = feedRef.current;
    if (root) root.scrollTo({ top: (active + 1) * root.clientHeight, behavior: 'smooth' });
  }

  if (videos === null) {
    return <section className="screen screen-center"><p className="muted">Loading…</p></section>;
  }

  if (videos.length === 0) {
    return (
      <section className="screen screen-center">
        <h1 className="h1">No videos yet</h1>
        <p className="muted">New situations are coming soon.</p>
      </section>
    );
  }

  const current = videos[active];

  return (
    <>
      <div className="feed-shell">
        <section className="feed" ref={feedRef}>
          {videos.map((video, index) => (
            <div key={video.id} className="slide" data-index={index}>
              <ClipPlayer
                youtubeId={video.youtube_id}
                start={Number(video.start_seconds)}
                end={Number(video.end_seconds)}
                cropX={video.crop_x === null ? null : Number(video.crop_x)}
                active={index === active}
                preload={Math.abs(index - active) === 1}
                onController={setController}
              />
            </div>
          ))}
          <div className="feed-end">
            <p className="muted">You have seen all videos.</p>
          </div>
        </section>

        {/* Fixed part: does not scroll, always for the video on screen */}
        <PlayerControls ctrl={controller} />
        <VoteButtons
          key={current.id}
          myVote={myVotes[current.id]}
          busy={busyId === current.id}
          onVote={(decision) => vote(current, decision)}
          onShowStats={() => showStats(current)}
        />
      </div>

      {result && <ResultPopup result={result} onClose={() => setResult(null)} onNext={nextVideo} />}
      {askLogin && <LoginPrompt onClose={() => setAskLogin(false)} />}
      {error && (
        <Popup title="Something went wrong" onClose={() => setError('')}>
          <p className="popup-text">{error}</p>
          <button type="button" className="btn btn-blue" onClick={() => setError('')}>OK</button>
        </Popup>
      )}
    </>
  );
}
