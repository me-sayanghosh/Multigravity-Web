/** How data moves, in words: the caption under the diagram and its text alternative. */
export const architectureSteps = [
  'Each account runs Google’s own Antigravity CLI in a private 0700 profile folder on your computer, and talks to Google directly.',
  'For the phone, the desktop connects out to a relay over WSS. Messages are AES-256-GCM encrypted end to end, so the relay only forwards ciphertext.',
  'On a private network or Tailscale you can skip the relay and connect the phone directly.',
];
