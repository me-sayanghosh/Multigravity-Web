/**
 * How a license key gets into the app. Shown on /thanks after checkout; the
 * desktop app shows the same steps on its License page.
 */
export const activationSteps = [
  {
    title: 'Copy your license key',
    body: 'It is on this page and in the receipt email from Dodo Payments.',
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
  'Lost the key? It is in the receipt email from Dodo Payments.',
];
