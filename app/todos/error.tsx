"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div role="alert">
      <p>Unable to load your todos.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
