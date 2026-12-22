import type { ReactNode } from "react";

type ArtProps = { className?: string };

function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
      <rect width="160" height="120" rx="18" fill="#f4f1e8" />
      {children}
    </svg>
  );
}

export function ElectronicsArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <rect x="28" y="28" width="78" height="52" rx="6" fill="#d9dee6" />
      <rect x="34" y="34" width="66" height="38" rx="3" fill="#2c3a4a" />
      <rect x="22" y="80" width="90" height="8" rx="3" fill="#c5ccd6" />
      <ellipse cx="122" cy="58" rx="16" ry="18" fill="#1f2a24" />
      <ellipse cx="122" cy="58" rx="8" ry="9" fill="#d7a84b" />
      <path d="M106 50c0-14 32-14 32 0" fill="none" stroke="#1f2a24" strokeWidth="5" />
    </Frame>
  );
}

export function FashionArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <path d="M38 78c8-22 22-34 42-34 10 0 18 4 24 12l18 8c4 2 6 6 4 10H42c-6 0-8-4-4-8Z" fill="#f7f4ee" stroke="#cfc6b6" />
      <path d="M46 74c10-4 22-4 34 0" stroke="#0b3b2e" strokeWidth="3" fill="none" />
      <rect x="96" y="34" width="28" height="36" rx="6" fill="#b7794a" />
      <path d="M102 34c0-8 16-8 16 0" fill="none" stroke="#8a5a34" strokeWidth="3" />
    </Frame>
  );
}

export function HomeArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <rect x="34" y="46" width="42" height="40" rx="8" fill="#efe6d4" />
      <path d="M76 58h16c6 0 10 6 8 12l-4 10H76" fill="#e4d3b4" />
      <rect x="42" y="38" width="26" height="10" rx="3" fill="#d7a84b" />
      <rect x="108" y="30" width="10" height="28" rx="3" fill="#8aa58a" />
      <path d="M98 58h30l-6 28H104Z" fill="#f7f4ee" stroke="#cfc6b6" />
    </Frame>
  );
}

export function BeautyArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <rect x="42" y="34" width="22" height="54" rx="8" fill="#dceee6" />
      <rect x="48" y="26" width="10" height="12" rx="3" fill="#0f5a43" />
      <rect x="72" y="42" width="20" height="46" rx="8" fill="#f3ead4" />
      <rect x="77" y="34" width="10" height="10" rx="3" fill="#d7a84b" />
      <rect x="100" y="50" width="24" height="38" rx="10" fill="#eadfd8" />
    </Frame>
  );
}

export function SportsArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <rect x="38" y="28" width="18" height="58" rx="8" fill="#dceee6" />
      <rect x="42" y="22" width="10" height="10" rx="3" fill="#0b3b2e" />
      <path d="M72 78c10-20 24-30 42-28 8 1 14 8 12 16H78c-6 0-8-4-6-8Z" fill="#f7f4ee" stroke="#cfc6b6" />
      <circle cx="118" cy="40" r="12" fill="#d7a84b" />
    </Frame>
  );
}

export function LinkArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <rect x="40" y="38" width="80" height="52" rx="8" fill="#e7d3b0" />
      <path d="M40 50h80" stroke="#c4a574" strokeWidth="6" />
      <rect x="68" y="62" width="24" height="14" rx="3" fill="#f7f4ee" />
    </Frame>
  );
}

export function HeadphonesArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <path d="M48 62c0-24 64-24 64 0" fill="none" stroke="#1f2a24" strokeWidth="8" />
      <rect x="38" y="58" width="18" height="28" rx="8" fill="#1f2a24" />
      <rect x="104" y="58" width="18" height="28" rx="8" fill="#1f2a24" />
    </Frame>
  );
}

export function SneakersArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <path d="M30 76c10-24 28-36 52-34 12 1 20 8 28 18l16 8c5 2 6 8 2 12H36c-8 0-10-6-6-12Z" fill="#f7f4ee" stroke="#cfc6b6" />
      <path d="M42 70c14-4 30-4 46 2" stroke="#0b3b2e" strokeWidth="3" fill="none" />
    </Frame>
  );
}

export function EarbudsArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <rect x="52" y="40" width="56" height="42" rx="16" fill="#f7f4ee" stroke="#d5d0c6" />
      <circle cx="70" cy="60" r="8" fill="#e8e4dc" />
      <circle cx="90" cy="60" r="8" fill="#e8e4dc" />
    </Frame>
  );
}

export function PhoneArt({ className }: ArtProps) {
  return (
    <Frame className={className}>
      <rect x="58" y="18" width="44" height="84" rx="10" fill="#2c3a4a" />
      <rect x="64" y="26" width="32" height="62" rx="4" fill="#8fb0c9" />
      <circle cx="80" cy="94" r="3" fill="#d9dee6" />
    </Frame>
  );
}
