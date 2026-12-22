// One-shot, in-memory handoff of a photo from the Home page to the Camera page.
// (Putting a multi-megabyte data URL in the query string is unreliable and was never read anyway.)
let pending: string | null = null;

export function setPendingImage(image: string) {
  pending = image;
}

/** Returns the waiting photo once, then forgets it. */
export function takePendingImage(): string | null {
  const image = pending;
  pending = null;
  return image;
}
