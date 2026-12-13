// Captures MobSF UI screenshots through the Chrome DevTools Protocol (Edge headless).
// Usage: node scripts/capturar_mobsf.mjs   (MobSF on http://localhost:8000, default local login)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const OUT = 'entregables/mobsf/capturas';
const BASE = 'http://localhost:8000';
const FINAL = 'cfe422c20e215cf1e23bf4158352950f';
const INICIAL = '944cb359adb6df2ca0588335cf8d9b98';
mkdirSync(OUT, { recursive: true });

const edge = spawn(EDGE, ['--headless=new', '--remote-debugging-port=9333', '--window-size=1280,900',
  '--user-data-dir=' + process.env.TEMP + '/edge-mobsf', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let list;
for (let i = 0; i < 40; i++) {
  try { list = await (await fetch('http://127.0.0.1:9333/json')).json(); if (list.length) break; } catch {}
  await sleep(500);
}
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pending = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); } };
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
const go = async (url, wait = 4000) => { await send('Page.navigate', { url }); await sleep(wait); };
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, 'base64'));
  console.log('saved', name);
};
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

await go(`${BASE}/login/?next=/recent_scans/`);
await evalJs(`document.querySelector('input[name=username]').value='mobsf';document.querySelector('input[name=password]').value='mobsf';document.querySelector('input[name=password]').form.submit();`);
await sleep(4000);
console.log('after login:', await evalJs('location.href'), await evalJs('document.title'));
await go(`${BASE}/recent_scans/`, 3000);
console.log('recent:', await evalJs('location.href'), await evalJs('document.title'));
await shot('01-escaneos-recientes');

for (const [tag, hash] of [['final', FINAL], ['inicial', INICIAL]]) {
  await go(`${BASE}/static_analyzer/${hash}/`, 6000);
  console.log('report:', await evalJs('location.href'), await evalJs('document.title'));
  const total = await evalJs('document.documentElement.scrollHeight');
  const pages = tag === 'final' ? 5 : 2;
  for (let p = 0; p < pages && p * 850 < total; p++) {
    await evalJs(`window.scrollTo(0, ${p * 850})`);
    await sleep(700);
    await shot(`02-reporte-${tag}-${p + 1}`);
  }
}
ws.close(); edge.kill();
process.exit(0);
