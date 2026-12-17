import Popup from './Popup.jsx';
import { UserIcon, WhistleIcon } from './icons.jsx';

// Stats shown right after voting (same pop-up style as other notices):
// overall split, then Fans vs Referees side by side; your vote and group highlighted.
export default function ResultPopup({ result, onClose, onNext }) {
  const mine = result.my_decision;
  const overall = percents(result.overall);
  const groups = result.groups ?? [];

  return (
    <Popup title={`Your call: ${mine === 'foul' ? 'Foul' : 'No foul'}`} tone={mine === 'foul' ? 'red' : 'blue'} onClose={onClose}>
      <div className="stats">
        <div className="stats-block">
          <div className="stats-head">
            <span>Everyone</span>
            <span className="stats-count">{result.overall.total} {result.overall.total === 1 ? 'vote' : 'votes'}</span>
          </div>
          <SplitBar foul={overall.foul} noFoul={overall.noFoul} mine={mine} big />
        </div>

        <div className="stats-groups">
          {groups.map((g) => {
            const p = percents(g);
            const isMine = g.group === result.my_group;
            return (
              <div key={g.group} className={`stats-group${isMine ? ' is-mine' : ''}`}>
                <div className="stats-group-head">
                  {g.group === 'referees' ? <WhistleIcon size={20} /> : <UserIcon size={18} />}
                  <span>{g.group === 'referees' ? 'Referees' : 'Fans'}</span>
                </div>
                <Row label="Foul" value={p.foul} tone="red" />
                <Row label="No foul" value={p.noFoul} tone="blue" />
                <span className="stats-count">{g.total} {g.total === 1 ? 'vote' : 'votes'}{isMine ? ' · you' : ''}</span>
              </div>
            );
          })}
        </div>
      </div>

      <button type="button" className="btn btn-blue btn-block" onClick={onNext}>Next video</button>
    </Popup>
  );
}

// Counts -> whole percentages that add up to 100 (0/0 when nobody voted).
function percents({ total, foul }) {
  if (!total) return { foul: 0, noFoul: 0 };
  const f = Math.round((foul / total) * 100);
  return { foul: f, noFoul: 100 - f };
}

function SplitBar({ foul, noFoul, mine }) {
  return (
    <div className="split">
      <div className="split-bar">
        <div className="split-foul" style={{ width: `${foul}%` }} />
        <div className="split-nofoul" style={{ width: `${noFoul}%` }} />
      </div>
      <div className="split-labels">
        <span className={`split-label red${mine === 'foul' ? ' is-mine' : ''}`}>Foul {foul}%</span>
        <span className={`split-label blue${mine === 'no_foul' ? ' is-mine' : ''}`}>No foul {noFoul}%</span>
      </div>
    </div>
  );
}

function Row({ label, value, tone }) {
  return (
    <div className="stat-row">
      <div className="stat-row-top">
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className="stat-track">
        <div className={`stat-fill ${tone}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
