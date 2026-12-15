/**
 * Security page copy, condensed from the desktop app's docs/SECURITY.md and
 * docs/TERMS_AND_COMPLIANCE.md. Claims here must stay within those documents.
 */
export type SecurityTopic = {
  id: string;
  title: string;
  lead: string;
  points: string[];
};

export const securityTopics: SecurityTopic[] = [
  {
    id: 'accounts',
    title: 'Every account stays separate',
    lead: 'MultiGravity never handles your Google credentials. Each account signs in with Google’s own flow, inside its own profile.',
    points: [
      'Passwords, cookies and OAuth tokens are never read, copied, pooled or stored',
      'Each account runs in its own profile folder, readable only by you (0700)',
      'Removing an account deletes its profile folder',
      'Logs, exports and saved messages have tokens, auth codes, API keys and bearer headers redacted',
    ],
  },
  {
    id: 'workspace',
    title: 'Agents stay inside the folders you choose',
    lead: 'Work happens in the folders you attach, on its own branch, and anything risky waits for you.',
    points: [
      'Editable folders get a separate git worktree per task; read-only folders cannot be written to',
      'New folders are scanned and must be trusted; .gitignore and your own ignore rules apply',
      'Commands like rm -rf, sudo, git push --force, DROP, or anything outside the folder pause for approval',
      'The app is a native program with no embedded browser, and the code editor loads nothing from the internet',
    ],
  },
  {
    id: 'remote',
    title: 'The phone link is end-to-end encrypted',
    lead: 'Remote access is off until you turn it on. When it is on, the relay passes along messages it cannot read.',
    points: [
      'X25519 key exchange, HKDF-SHA256 key derivation and AES-256-GCM encryption, with separate keys each way',
      'Sequence numbers and a replay window drop repeated or stale messages',
      'Pairing uses a single-use QR code signed with Ed25519; its keys never touch the relay',
      'The relay rejects plaintext, rate-limits, and sends push notifications without account names, prompts or diffs',
      'By default the desktop only connects outward; a direct link is allowed only to private, Tailscale or loopback addresses',
    ],
  },
  {
    id: 'phone-limits',
    title: 'Your phone can do less than your desktop',
    lead: 'A paired phone can follow tasks and answer approvals, but security-sensitive actions stay on the desktop.',
    points: [
      'A phone cannot add or remove accounts, pair or revoke devices, or change security settings',
      'It cannot attach folders outside the ones already attached, or skip an approval',
      'Destructive prompts sent from the phone still need confirming on the desktop',
      'The phone app is locked by a passkey or PIN, and sessions expire on a timer you set',
      'Revoking a device disconnects it at once and invalidates its keys',
    ],
  },
  {
    id: 'data',
    title: 'What leaves your machine',
    lead: 'Code, chats, diffs and usage stay on your computer. Only two kinds of traffic go out.',
    points: [
      'The Antigravity CLI talking to Google, for each of your accounts',
      'Encrypted messages to your relay, only while remote access is on',
      'The CLI runs with its telemetry disabled, and the app collects no background analytics',
    ],
  },
];

/** How MultiGravity stays within the way Antigravity is meant to be used. */
export const guardrails: string[] = [
  'All agent work runs through the official agy CLI you install. MultiGravity does not call Google’s services directly.',
  'Tokens stay with the CLI and your system. MultiGravity never extracts or replays them.',
  'Each task starts on the account you picked. When that account runs out of quota, the chat can continue on another account you own; you can turn this off in Settings.',
  'Only accounts you own. No credential sharing, and nothing to resell.',
];

export const antigravityTermsUrl = 'https://antigravity.google/terms';
