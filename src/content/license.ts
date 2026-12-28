/**
 * How a license key gets into the app. Shown after checkout and on /thanks;
 * the desktop app shows the same steps on its License page.
 */
export const activationSteps = [
  {
    title: 'Find the email from Dodo Payments',
    body: "Your license key is in the receipt for MultiGravity Pro. It usually arrives within a few minutes; check spam if you don't see it.",
  },
  {
    title: 'Open MultiGravity',
    body: 'Open Settings (⌘, on macOS, Ctrl+, on Windows and Linux) and choose License.',
  },
  {
    title: 'Paste the key and choose Activate',
    body: 'MultiGravity checks the key once online. After that it works offline too.',
  },
];

export const licenseFacts = [
  'One key works on up to 3 of your computers. Deactivate it on one in Settings → License to move it.',
  'Lost the key? Search your email for the Dodo Payments receipt for MultiGravity Pro.',
];
