// Headless render check for Harvester Contractor Desk.
// Uses the Playwright-bundled chromium headless shell over CDP
// (Node 24 global WebSocket client — no extra deps).
// Run: node scripts/render-check.mjs
// Expects: vite preview on http://localhost:4173 and the headless shell
// on --remote-debugging-port=9222.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'verification');
fs.mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getTarget() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9222/json/list');
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch { /* not up yet */ }
    await sleep(500);
  }
  throw new Error('No CDP page target found on port 9222');
}

let id = 0;
const pending = new Map();
const consoleErrors = [];
const failedRequests = [];

async function main() {
  const target = await getTarget();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push('EXCEPTION: ' + (msg.params?.exceptionDetails?.text || '') + ' ' + (msg.params?.exceptionDetails?.exception?.description || ''));
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
      consoleErrors.push('CONSOLE: ' + msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
    } else if (msg.method === 'Network.loadingFailed') {
      failedRequests.push(msg.params?.errorText || 'loading failed');
    }
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://localhost:4173/' });
  await sleep(3000);

  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('Evaluate failed: ' + JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };

  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, name), Buffer.from(r.data, 'base64'));
    console.log('saved', name);
  };

  let fail = 0;
  const check = (name, ok) => {
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
    if (!ok) fail++;
  };

  // Dashboard render
  const dashText = await evalJs(`document.body.innerText`);
  check('app mounted (root has content)', dashText.length > 500);
  check('dashboard shows billed Rs 513,000', dashText.includes('513,000'));
  check('dashboard shows collected Rs 385,000', dashText.includes('385,000'));
  check('dashboard shows outstanding Rs 128,000', dashText.includes('128,000'));
  check('dashboard shows season profit Rs 264,600', dashText.includes('264,600'));
  check('dashboard shows 114 ac harvested', dashText.includes('114 ac'));
  check('dashboard shows 184 ac booked', dashText.includes('184 ac'));
  check('dashboard shows diesel stock 144 L', dashText.includes('144 L'));
  check('dashboard shows 62.0% progress', dashText.includes('62.0%'));
  check('dashboard shows top defaulter Imran Yousuf', dashText.includes('Imran Yousuf'));
  check('footer line present', dashText.includes('Fasal ka waqt, koi der nahi.'));
  check('no emoji in UI text', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(dashText));

  // Sidebar modules
  const navLabels = await evalJs(`[...document.querySelectorAll('aside nav button')].map(b => b.textContent)`);
  const expected = ['Dashboard', 'Season & Machines', 'Bookings', 'Daily Plan', 'Work Log', 'Farmers', 'Payments', 'Crew', 'Diesel', 'Maintenance', 'Money & P&L', 'Expenses', 'Villages & Route', 'Reminders', 'Reports', 'Settings', 'Roles & Access', 'Harvester Chat'];
  for (const label of expected) check(`nav has "${label}"`, navLabels.includes(label));
  check('nav count is 18', navLabels.length === 18);

  await shot('harvester-dash.png');

  // Bookings view
  await evalJs(`[...document.querySelectorAll('aside nav button')].find(b => b.textContent === 'Bookings').click(); 'ok'`);
  await sleep(800);
  const bookingsText = await evalJs(`document.body.innerText`);
  check('bookings shows Haji Allah Ditta', bookingsText.includes('Haji Allah Ditta'));
  check('bookings shows + New Booking button', bookingsText.includes('New Booking'));
  check('bookings shows Done / In progress / Booked filters', bookingsText.includes('In progress') && bookingsText.includes('Booked'));
  check('bookings shows season calendar', bookingsText.includes('Season calendar'));
  await shot('harvester-bookings.png');

  // Money & P&L view
  await evalJs(`[...document.querySelectorAll('aside nav button')].find(b => b.textContent === 'Money & P&L').click(); 'ok'`);
  await sleep(800);
  const pnlText = await evalJs(`document.body.innerText`);
  check('P&L shows billed 513,000', pnlText.includes('513,000'));
  check('P&L shows total costs 248,400', pnlText.includes('248,400'));
  check('P&L shows profit 264,600', pnlText.includes('264,600'));
  check('P&L shows diesel cost 125,400', pnlText.includes('125,400'));
  check('P&L shows crew cost 66,000', pnlText.includes('66,000'));
  check('P&L shows maintenance 45,000', pnlText.includes('45,000'));
  check('P&L shows profit per acre 2,321', pnlText.includes('2,321'));
  await shot('harvester-pnl.png');

  // Operator role hides money views
  await evalJs(`[...document.querySelectorAll('header select')].find(s => [...s.options].some(o => o.value === 'operator')).value = 'operator'; [...document.querySelectorAll('header select')][0].dispatchEvent(new Event('change', { bubbles: true })); 'ok'`);
  await sleep(800);
  const opNav = await evalJs(`[...document.querySelectorAll('aside nav button')].map(b => b.textContent)`);
  check('operator nav hides Money & P&L', !opNav.includes('Money & P&L'));
  check('operator nav hides Payments', !opNav.includes('Payments'));
  check('operator nav hides Settings', !opNav.includes('Settings'));
  check('operator nav keeps Daily Plan', opNav.includes('Daily Plan'));
  check('operator nav keeps Work Log', opNav.includes('Work Log'));
  const opText = await evalJs(`document.body.innerText`);
  check('operator dashboard shows no billed figure', !opText.includes('513,000'));

  // Console / network health
  check('0 console errors', consoleErrors.length === 0);
  if (consoleErrors.length) console.log('console errors:', consoleErrors);
  check('0 failed requests', failedRequests.length === 0);
  if (failedRequests.length) console.log('failed requests:', failedRequests);

  ws.close();
  console.log(fail === 0 ? '\nRENDER CHECK PASSED' : `\n${fail} RENDER CHECK(S) FAILED`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error('RENDER CHECK ERROR:', e.message); process.exit(1); });
