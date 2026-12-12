// Captures the site's screenshots from the desktop app running in its e2e
// mock mode: a throwaway data folder, the mock engine and a sample git repo,
// so no real account or file ever appears.
//
//   MG_DESKTOP_REPO=../Multigravity npm run screenshots:capture
//
// Needs the desktop app built first (npm run build in apps/desktop). Writes
// PNGs to the folder given as the first argument (default assets-src/screenshots,
// as raw numbered captures; copy the ones the site uses under their media names).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const repoRoot = path.resolve(process.env.MG_DESKTOP_REPO ?? '../Multigravity');
const require = createRequire(path.join(repoRoot, 'package.json'));
const { _electron: electron } = require('playwright');
const out = path.resolve(process.argv[2] ?? 'assets-src/screenshots/raw');
fs.mkdirSync(out, { recursive: true });

function sampleRepo(base) {
  const dir = path.join(base, 'payments-api');
  const files = {
    'src/auth.ts': 'export function refreshAuth() {\n  return true;\n}\n',
    'src/billing.ts':
      'export function chargeCard(amount: number) {\n  return amount > 0 ? 200 : 400;\n}\n',
    'README.md': '# Payments API\n',
  };
  for (const [rel, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), body);
  }
  const git = (...args) => execFileSync('git', args, { cwd: dir });
  git('init', '-q');
  git('config', 'user.name', 'Demo');
  git('config', 'user.email', 'demo@example.com');
  git('add', '.');
  git('commit', '-qm', 'init');
  return dir;
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mg-shots-'));
const repo = sampleRepo(tmp);
const app = await electron.launch({
  cwd: repoRoot,
  args: [
    path.join(repoRoot, 'apps/desktop/dist-electron/main.cjs'),
    '--force-device-scale-factor=2',
  ],
  env: {
    ...process.env,
    MG_DATA_DIR: path.join(tmp, 'appdata'),
    MG_LOAD_FILE: '1',
    MG_HEADLESS: '1',
    MG_E2E_MOCK: '1',
    MG_E2E_PERMISSION: '1',
    MG_E2E_PICKED_FOLDER: repo,
  },
});

const shot = async (page, name) => {
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  console.log('saved', name);
};

try {
  const page = await app.firstWindow();
  await app.evaluate(({ BrowserWindow }) => {
    for (const win of BrowserWindow.getAllWindows()) win.setContentSize(1440, 900);
  });
  // Runs in the app window, not in Node.
  await page.evaluate(() => globalThis.localStorage.setItem('mg.rail.groupBy', 'account'));
  await page.reload();
  await page.waitForLoadState('domcontentloaded');
  await page.setViewportSize?.({ width: 1440, height: 900 }).catch(() => {});

  await shot(page, '00-welcome');
  await page
    .getByTestId('welcome-signin-screen')
    .getByRole('button', { name: 'Continue with Google' })
    .click();
  await page
    .getByText('agy 1.5.19')
    .first()
    .waitFor({ timeout: 15000 })
    .catch(() => {});

  await page.getByRole('button', { name: 'Accounts' }).click();
  await page.getByRole('button', { name: 'Rename' }).first().click();
  await page.getByLabel('Rename Mock User').fill('Work');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByLabel('New account label').fill('Personal');
  await page.getByRole('button', { name: 'Add & Sign In' }).click();
  await page.getByLabel('New account label').fill('Research');
  await page.getByRole('button', { name: 'Add & Sign In' }).click();
  await shot(page, '01-accounts');
  await page.keyboard.press('Escape');

  await page.locator('.mg-account-item', { hasText: 'Work' }).click();
  await page.getByRole('button', { name: 'Connect folder for Work' }).click();
  await page.getByRole('button', { name: 'Trust & Attach' }).click();

  const prompt = page.getByLabel('Prompt input');
  await shot(page, '02-empty-task');
  await prompt.fill('Add retry with exponential backoff to chargeCard and cover it with tests');
  await page.getByRole('button', { name: 'Send' }).click();
  await page.getByText('Approval needed').waitFor();
  await shot(page, '03-approval');
  await page.getByRole('button', { name: 'Approve' }).click();
  await page.getByText(/Echo:/).first().waitFor();
  await shot(page, '04-response');
  // Make a real change in the task's worktree with the built-in editor, so the
  // diff review has something to show.
  await page.getByRole('button', { name: 'Code Editor' }).click();
  await page.locator('.mg-diff-file-btn', { hasText: 'src/billing.ts' }).click();
  const editor = page.locator('.mg-diff-monaco .monaco-editor');
  await editor.waitFor();
  await editor.click();
  const source = [
    'const MAX_ATTEMPTS = 4;',
    '',
    'const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));',
    '',
    'export async function chargeCard(amount: number, attempt = 1): Promise<number> {',
    '  if (amount <= 0) return 400;',
    '  try {',
    '    return await submitCharge(amount);',
    '  } catch (error) {',
    '    if (attempt >= MAX_ATTEMPTS) throw error;',
    '    await wait(2 ** attempt * 100);',
    '    return chargeCard(amount, attempt + 1);',
    '  }',
    '}',
    '',
  ].join('\n');
  // Paste through the app's own clipboard: typing would trigger auto-indent.
  await app.evaluate(({ clipboard }, text) => clipboard.writeText(text), source);
  const mod = process.platform === 'darwin' ? 'Meta' : 'Control';
  await page.keyboard.press(`${mod}+a`);
  await page.keyboard.press(`${mod}+v`);
  await page.waitForTimeout(500);
  await shot(page, '04c-editor');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('button', { name: 'Back to Task' }).click();
  await page.getByRole('button', { name: 'Review Diff' }).click();
  await page.locator('.monaco-diff-editor').waitFor();
  await page.waitForTimeout(1200);
  await shot(page, '04b-diff');
  await page.getByRole('button', { name: 'Back to Task' }).click();

  await page.getByRole('button', { name: 'New Conversation', exact: true }).click();
  await prompt.fill('Audit the auth module for token refresh races');
  await page.getByRole('button', { name: 'Send' }).click();
  await page.getByText('Approval needed').waitFor();
  await page.getByRole('button', { name: 'Add attachments or context' }).click();
  await page.getByRole('menuitem', { name: /Task Queue/i }).click();
  const queue = page.getByLabel('Queue prompt for Work');
  for (const item of ['Fix lint warnings', 'Update the release notes', 'Bump dependencies']) {
    await queue.fill(item);
    await queue.press('Enter');
  }
  await shot(page, '05-queue');
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Overview' }).click();
  await page.getByText(/Overview \(\d+ accounts\)/).waitFor();
  await shot(page, '06-overview');

  await page.keyboard.press(`${mod}+/`);
  await shot(page, '07-shortcuts');
  await page.keyboard.press('Escape');
} catch (error) {
  console.error('FAILED:', error.message.split('\n')[0]);
  const page = await app.firstWindow();
  await page.screenshot({ path: path.join(out, 'zz-error.png') });
} finally {
  await app.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}
