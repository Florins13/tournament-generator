// Shown while lazy route chunks (and later, Suspense data) are loading.
export function Loading() {
  return (
    <p role="status">
      LOADING<span className="blink">_</span>
    </p>
  );
}
