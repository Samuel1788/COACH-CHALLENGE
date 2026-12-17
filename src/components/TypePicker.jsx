import { isRefereeType } from '../lib/viewerTypes.js';
import { UserIcon, WhistleIcon } from './icons.jsx';

// Two (or more) big tiles: "Hockey Fan" and "Pro Referee".
export default function TypePicker({ types, value, onChange }) {
  return (
    <div className="type-picker" role="radiogroup" aria-label="Account type">
      {types.map((t) => {
        const selected = t.code === value;
        return (
          <button
            key={t.code}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`type-tile${selected ? ' is-selected' : ''}`}
            onClick={() => onChange(t.code)}
          >
            {isRefereeType(types, t.code) ? <WhistleIcon size={30} /> : <UserIcon size={28} />}
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
