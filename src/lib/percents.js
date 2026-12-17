// Vote counts -> whole percentages that always add up to 100
// ({ total: 3, foul: 2 } -> { foul: 67, noFoul: 33 }; nobody voted -> 0 / 0).
export function percents({ total, foul }) {
  const all = Number(total);
  if (!all) return { foul: 0, noFoul: 0 };
  const f = Math.round((Number(foul) / all) * 100);
  return { foul: f, noFoul: 100 - f };
}
