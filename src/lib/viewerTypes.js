import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';

// Fallback used until the list loads (or when Supabase is not connected).
const DEFAULT_TYPES = [
  { code: 'fan', label: 'Hockey Fan', stats_group: 'fans' },
  { code: 'referee', label: 'Pro Referee', stats_group: 'referees' },
];

// Account types the user can pick, loaded from the viewer_types table,
// so a new type added in the database appears here automatically.
export function useViewerTypes() {
  const [types, setTypes] = useState(DEFAULT_TYPES);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('viewer_types')
      .select('code, label, stats_group')
      .eq('selectable', true)
      .order('sort_order')
      .then(({ data }) => {
        if (data?.length) setTypes(data);
      });
  }, []);

  return types;
}

// Referee-like types get the whistle icon, everyone else the person icon.
export function isRefereeType(types, code) {
  return types.find((t) => t.code === code)?.stats_group === 'referees';
}
