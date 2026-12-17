// FOUL / NO FOUL. After voting, the chosen button stays highlighted and
// tapping either button opens the stats again.
export default function VoteButtons({ myVote, busy, onVote, onShowStats }) {
  const voted = Boolean(myVote);

  function click(decision) {
    if (busy) return;
    if (voted) onShowStats();
    else onVote(decision);
  }

  const cls = (decision, base) => {
    if (!voted) return base;
    return `${base} ${myVote === decision ? 'is-mine' : 'is-other'}`;
  };

  return (
    <div className="vote">
      <button type="button" className={cls('foul', 'btn-vote btn-foul')} onClick={() => click('foul')} disabled={busy}>
        Foul
        {myVote === 'foul' && <small className="vote-mark">Your call</small>}
      </button>
      <button type="button" className={cls('no_foul', 'btn-vote btn-nofoul')} onClick={() => click('no_foul')} disabled={busy}>
        No foul
        {myVote === 'no_foul' && <small className="vote-mark">Your call</small>}
      </button>
    </div>
  );
}
