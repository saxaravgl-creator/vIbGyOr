import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = JSON.parse(fs.readFileSync(path.join(root, "test/fixtures/background-prototypes-2026-12-28.json"), "utf8"));
const jiti = createJiti(import.meta.url);
const { renderBackgroundComposition } = jiti(path.join(root, "src/backgroundComposition.ts"));

const cards = fixtures.map((item) => {
  const rendered = renderBackgroundComposition(item.backgroundComposition);
  if (!rendered) throw new Error(`Renderer rejected ${item.id}`);
  const hex = item.pageColor.slice(1);\n  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));\n  const luminance = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;\n  const ink = luminance > 0.52 ? "#25232a" : "#f7f3fa";\n  const panel = luminance > 0.52 ? "rgba(255,255,255,.32)" : "rgba(10,8,18,.30)";\n  const style = [
    `background-color:${item.pageColor}`,
    `background-image:${rendered.image}`,
    `background-size:${rendered.size}`,
    `background-position:${rendered.position}`,
    `background-repeat:${rendered.repeat}`,
    `background-blend-mode:${rendered.blendMode}`
  ].join(";");
  return `<article class="card"><div class="sample" style="${style}"><div class="doc" style="color:${ink};background:${panel}"><div class="eyebrow">VIBGYOR · BACKGROUND PROTOTYPE</div><h2>Заголовок заметки</h2><p>Спокойный текст для оценки фона. Проверяем, не мешают ли узор, световые поля и переходы чтению.</p><blockquote>Цитата — пример отдельного смыслового блока.</blockquote><div class="callout"><b>ВАЖНО</b><br>Пример Callout и контрастных границ.</div><p class="muted">Вторичный текст · метаданные · подпись</p></div></div><footer><strong>${item.id}</strong><span>${item.name.replace(/^BG-P\d+\s*[—-]\s*/, "")}</span></footer></article>`;
}).join("");

const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>VIBGYOR background prototype render</title><style>
*{box-sizing:border-box}body{margin:0;padding:28px;background:#e8e8eb;color:#20232a;font:14px/1.45 Inter,Arial,sans-serif}
header{margin:0 auto 22px;max-width:1480px}h1{font-size:24px;margin:0 0 6px}.sub{color:#626875}
.grid{max-width:1480px;margin:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.card{min-width:0;background:#fff;border:1px solid #c9cbd1;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px #0000000d}
.sample{height:250px;padding:17px;overflow:hidden;background-attachment:local}
.doc{max-width:390px;margin:0 auto;padding:10px 14px;border-radius:8px;background:#ffffff20}
.eyebrow{font-size:9px;letter-spacing:.14em;font-weight:700;opacity:.72}
h2{font-size:19px;margin:9px 0 8px}p{font-size:12px;margin:7px 0}blockquote{margin:8px 0;padding:5px 9px;border-left:3px solid currentColor;font-size:11px;background:#ffffff24}
.callout{padding:7px 9px;border:1px solid currentColor;border-radius:6px;background:#ffffff24;font-size:11px}.muted{opacity:.68}
footer{display:flex;gap:10px;align-items:baseline;padding:10px 12px;font-size:12px}footer strong{font-variant-numeric:tabular-nums}footer span{color:#555d68}
@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:580px){body{padding:12px}.grid{grid-template-columns:1fr}}
</style></head><body><header><h1>VIBGYOR — 18 background prototypes</h1><div class="sub">Rendered directly by renderBackgroundComposition() from the plugin source. Neutral sample content is for visual inspection only.</div></header><main class="grid">${cards}</main></body></html>`;
fs.mkdirSync(path.join(root, "artifacts"), { recursive: true });
fs.writeFileSync(path.join(root, "artifacts/background-prototypes.html"), html);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
await page.goto("file://" + path.join(root, "artifacts/background-prototypes.html"));
await page.screenshot({ path: path.join(root, "artifacts/background-prototypes.png"), fullPage: true });
await browser.close();
console.log(JSON.stringify({ rendered: fixtures.length, screenshot: "artifacts/background-prototypes.png", html: "artifacts/background-prototypes.html" }));
