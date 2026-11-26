// V15 cardboard prototype drawings: board cards in index.html, part SVGs, sheet SVG and PDF.
// Usage: node scripts/build-cardboard-drawings.mjs   (PDF needs Google Chrome installed)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const TMP = path.join(ROOT, "tmp", "pdfs");
fs.mkdirSync(TMP, { recursive: true });

const PURPLE = "#7a2cb0",
  MUTED = "#675b70",
  KRAFT = "#d4ab74",
  EDGE = "#8a6a43";

// 1 SVG unit = 1 mm. Hole: [cx from left, cy from bottom, diameter].
const boards = [
  { id: "A", title: "上板", w: 190, h: 140, note: "上方封閉，不開孔。" },
  { id: "B", title: "底板", w: 190, h: 140, note: "主機直接放置，可加防滑墊。" },
  { id: "C", title: "左板", w: 140, h: 70, note: "側門折線在這一端。" },
  { id: "D", title: "右板", w: 140, h: 70, note: "封閉端，靠主機右側。" },
  { id: "E", title: "前側門", w: 190, h: 70, note: "左端折線打開；圓孔穿 HDMI 線，對齊背面圓洞。", door: true, hole: [40, 35, 18] },
  { id: "F", title: "圓洞板", w: 80, h: 70, note: "擷取器 USB 線由圓洞穿出接主機。", hole: [40, 35, 18] },
  { id: "G", title: "隔板", w: 80, h: 70, note: "隔出左格放擷取器。" },
];
const cm = (mm) => `${mm / 10}`;

function boardSVG(b) {
  const x = (300 - b.w) / 2,
    y = b.h > 100 ? 40 : 95;
  let body = `<rect x="${x}" y="${y}" width="${b.w}" height="${b.h}" fill="${KRAFT}" stroke="${EDGE}"/>`;
  if (b.hole) {
    const [cx, cy, d] = b.hole;
    body += `<circle cx="${x + cx}" cy="${y + b.h - cy}" r="${d / 2}" fill="#fcf9ff" stroke="${PURPLE}"/>`;
    const text = b.door ? "圓孔 Ø約1.8 cm・距左 4 cm，對齊背面圓洞" : "圓洞 Ø約1.8 cm・置中（照片估計）";
    body += `<text x="150" y="${y + b.h + (b.door ? 48 : 34)}" text-anchor="middle">${text}</text>`;
  }
  if (b.door) {
    body += `<path d="M${x} ${y} V${y + b.h}" stroke="${PURPLE}" stroke-width="2" stroke-dasharray="5 3"/>`;
    body += `<rect x="${x + b.w - 18}" y="${y + b.h / 2 - 11}" width="12" height="22" fill="#e9d9b6" stroke="${EDGE}"/>`;
    body += `<text x="150" y="${y + b.h + 34}" text-anchor="middle">虛線＝折線（開門軸）・右端拉片</text>`;
  }
  body += `<text x="150" y="${y + b.h + 17}" text-anchor="middle">${cm(b.w)} cm</text>`;
  body += `<text x="${x - 10}" y="${y + b.h / 2}" text-anchor="middle" transform="rotate(-90 ${x - 10} ${y + b.h / 2})">${cm(b.h)} cm</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 280" role="img" aria-label="${b.id} ${b.title} ${cm(b.w)}乘${cm(b.h)}公分"><g font-family="sans-serif" font-size="10" fill="${MUTED}"><text x="25" y="20" font-size="12" fill="${PURPLE}">${b.id} / ${b.title}　${cm(b.w)} × ${cm(b.h)} cm</text>${body}</g></svg>`;
}

// Remove drawings of the retired wooden parts.
for (const f of fs.readdirSync(DIST)) if (/^part-[a-z]\.svg$/.test(f)) fs.unlinkSync(path.join(DIST, f));
const svgs = boards.map((b) => {
  const svg = boardSVG(b);
  fs.writeFileSync(path.join(DIST, `part-${b.id.toLowerCase()}.svg`), svg, "utf8");
  return svg;
});
const inner = (s) => s.slice(s.indexOf(">") + 1, s.lastIndexOf("</svg>"));
const sheet =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560">' +
  svgs.map((s, i) => `<svg x="${(i % 4) * 300}" y="${Math.floor(i / 4) * 280}" width="300" height="280" viewBox="0 0 300 280">${inner(s)}</svg>`).join("") +
  "</svg>";
fs.writeFileSync(path.join(DIST, "boards.svg"), sheet, "utf8");

// Board cards between markers in index.html.
const htmlPath = path.join(DIST, "index.html");
const html = fs.readFileSync(htmlPath, "utf8");
const cards = boards
  .map((b, i) => `<button class="board-card" data-board="${b.id}" aria-pressed="false">${svgs[i]}<span class="board-purpose">${b.note}</span></button>`)
  .join("\n");
const re = /(<!-- boards:start -->)[\s\S]*?(<!-- boards:end -->)/;
if (!re.test(html)) throw Error("index.html is missing <!-- boards:start/end --> markers");
fs.writeFileSync(htmlPath, html.replace(re, `$1\n${cards}\n$2`), "utf8");

// Printable A3 drawing -> PDF through headless Chrome.
const rows = boards
  .map((b) => `<tr><td>${b.id}</td><td>${b.title}</td><td>${cm(b.w)} × ${cm(b.h)} cm</td><td>1</td><td>${b.note}</td></tr>`)
  .join("");
const page = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><style>
@page{size:A3 landscape;margin:14mm}
body{font-family:"Microsoft JhengHei","Noto Sans TC",sans-serif;color:${MUTED};margin:0}
h1{color:${PURPLE};font-size:22pt;margin:0 0 4pt}p{margin:0 0 10pt;font-size:11pt}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;margin:3mm auto;width:76%}
.grid svg{width:100%;height:auto;border:1px solid #dfd4e7;border-radius:6px;background:#fcf9ff}
table{border-collapse:collapse;width:100%;font-size:10.5pt}td,th{border-bottom:1px solid #dfd4e7;padding:4pt 6pt;text-align:left}th{color:${PURPLE}}
small{font-size:9pt}
</style></head><body>
<h1>豐禾｜超音波錄影盒 紙箱原型 V15</h1>
<p>外觀 長19 × 深14 × 高7 cm／瓦楞紙板／7 片紙板／各圖同比例示意，非 1:1 裁切樣板</p>
<div class="grid">${svgs.join("")}</div>
<table><tr><th>編號</th><th>紙板</th><th>尺寸</th><th>數量</th><th>說明</th></tr>${rows}</table>
<p style="margin-top:8pt">組裝：前方整片側門沿左端折線打開，門上圓孔與背面圓洞前後對齊。背面左端 F 圓洞板，其餘約 11 cm 開放露出主機接頭。G 隔板從背面往前立 8 cm，左格放擷取器。</p><p>接線：① 超音波 HDMI → 前孔 → 擷取器；擷取器 USB → 後方圓洞 → 主機背面 USB；② 超音波機上方讀卡機 USB → 主機背面 USB；③ 插座 → 變壓器（盒外）→ 主機背面 DC（靠圓洞板那側）；④ 牆上網路孔 → 主機背面網路孔。</p>
<small>外觀 19 × 14 × 7 cm 與兩片 8 × 7 cm 紙板為實物尺寸；圓洞直徑、隔板與主機位置依照片估計，請以紙箱實物量測修正。HDMI 接頭約 2 × 1 cm，須確認能穿過前孔。主機 124 × 124 × 53.7 mm、擷取器 44 × 90 × 18 mm 為參考。</small>
</body></html>`;
const pagePath = path.join(TMP, "cardboard-drawing.html");
fs.writeFileSync(pagePath, page, "utf8");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find((p) => fs.existsSync(p));
if (!chrome) throw Error("Google Chrome not found; PDF not generated");
const pdf = path.join(DIST, "豐禾超音波錄影盒-板件設計圖.pdf");
execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--print-to-pdf=${pdf}`, `file:///${pagePath.replaceAll("\\", "/")}`], { stdio: "ignore" });
console.log(JSON.stringify({ boards: boards.map((b) => b.id), pdf: fs.statSync(pdf).size }));
