import type { ReactNode } from "react";

function Stroke({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconWait() {
  return (
    <Stroke>
      <path d="M6 2h12M6 22h12M7 2v4a5 5 0 0 0 10 0V2M7 22v-4a5 5 0 0 1 10 0v4" />
    </Stroke>
  );
}

export function IconTrash() {
  return (
    <Stroke>
      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
    </Stroke>
  );
}

export function IconBack() {
  return (
    <Stroke>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
    </Stroke>
  );
}

export function IconPlus() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconChecks() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 7 17l-5-5" />
      <path d="m22 10-7.5 7.5L13 16" />
    </svg>
  );
}

export function IconCheck() {
  return (
    <Stroke>
      <path d="M20 6 9 17l-5-5" />
    </Stroke>
  );
}

export function IconX() {
  return (
    <Stroke>
      <path d="M18 6 6 18M6 6l12 12" />
    </Stroke>
  );
}
