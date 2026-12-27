import { Lock, LockOpen } from 'lucide-react';
import type { ProfileLockState } from '../types';

/** Custom inline SVG: closed padlock with a pencil inside the body (Canva-style "protected" state). */
export function LockPencilIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Padlock shackle */}
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      {/* Padlock body */}
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      {/* Pencil in the middle of the lock body */}
      <path d="M10.2 17.8l4.1-4.1 1.4 1.4-4.1 4.1-1.9.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ProfileLockGlyph({
  lockState,
  className = 'h-3.5 w-3.5',
}: {
  lockState: ProfileLockState;
  className?: string;
}) {
  if (lockState === 'protected') {
    return <LockPencilIcon className={className} />;
  }
  if (lockState === 'locked') {
    return <Lock className={className} strokeWidth={2.25} aria-hidden="true" />;
  }
  return <LockOpen className={className} strokeWidth={2} aria-hidden="true" />;
}
