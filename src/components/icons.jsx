// Small line icons shared by the top bar and the account type picker.

export function UserIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
    </svg>
  );
}

export function WhistleIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="miter" aria-hidden="true">
      {/* round chamber + square mouthpiece */}
      <circle cx="9" cy="14" r="5.5" />
      <path d="M9 8.5h12v5h-6.6" />
      <circle cx="9" cy="14" r="1.6" fill="currentColor" stroke="none" />
      {/* ring on top */}
      <path d="M5 9.5 3.5 6" />
      <circle cx="3" cy="4.8" r="1.4" />
    </svg>
  );
}
