#!/usr/bin/env node
/**
 * Build script: multi-agent-guide.md → multi-agent-guide.html
 * Uses markdown-it with custom rendering to match the original HTML design.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import markdownIt from 'markdown-it';
import markdownItAnchor from 'markdown-it-anchor';
import markdownItAttrs from 'markdown-it-attrs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MD_PATH = path.join(ROOT, 'multi-agent-guide.md');
const HTML_PATH = path.join(ROOT, 'multi-agent-guide.html');

const md = markdownIt({ html: true, linkify: true, typographer: true })
  .use(markdownItAnchor, { permalink: false })
  .use(markdownItAttrs);

const template = (body) => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Guia Multi-Agente — Setup MAC</title>
<style>
:root {
  --bg:#0b0d12; --fg:#e8e8e8; --muted:#8a8a8a;
  --card:#14171f; --border:#2a2f3a;
  --accent:#00d4aa; --accent-dim:#00d4aa33;
  --warn:#ffb800; --err:#ff4d6a; --info:#4da6ff;
  --code:#1e222a; --code-fg:#c8d4e8;
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif;
  --font-mono: "SF Mono", "Fira Code", "Monaco", monospace;
}
* { box-sizing:border-box; margin:0; padding:0; }
body { font-family:var(--font-sans); background:var(--bg); color:var(--fg); line-height:1.6; min-height:100vh; padding:40px 20px; }
.container { max-width:1100px; margin:0 auto; }
h1 { font-size:clamp(28px,5vw,42px); font-weight:700; letter-spacing:-0.02em; margin-bottom:8px; background:linear-gradient(135deg,var(--fg),var(--accent)); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
.subtitle { color:var(--muted); font-size:18px; margin-bottom:40px; }
.badge { display:inline-block; padding:4px 10px; border-radius:999px; font-size:11px; font-weight:600; letter-spacing:0.05em; text-transform:uppercase; }
.badge-free { background:var(--accent-dim); color:var(--accent); }
.badge-paid { background:#ffb80022; color:var(--warn); }
.badge-wait { background:#ff4d6a22; color:var(--err); }
.section { margin-bottom:48px; }
.section-title { display:flex; align-items:center; gap:12px; font-size:20px; font-weight:600; margin-bottom:20px; padding-bottom:8px; border-bottom:1px solid var(--border); }
.section-title::before { content:""; width:4px; height:24px; background:var(--accent); border-radius:2px; }
.grid { display:grid; gap:16px; }
.grid-4 { grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); }
.grid-2 { grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); }
.card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:24px; transition:border-color .2s, box-shadow .2s; }
.card:hover { border-color:var(--accent); box-shadow:0 8px 32px rgba(0,212,170,0.08); }
.card-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; }
.card-title { font-size:16px; font-weight:600; }
.card-model { font-family:var(--font-mono); font-size:11px; color:var(--muted); }
.agent-row { display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid var(--border); }
.agent-row:last-child { border-bottom:none; }
.agent-avatar { width:40px; height:40px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:14px; color:#0b0d12; }
.agent-info { flex:1; }
.agent-name { font-weight:600; }
.agent-desc { font-size:13px; color:var(--muted); margin-top:2px; }
.cmd-box { background:var(--code); border:1px solid var(--border); border-radius:8px; padding:14px 16px; font-family:var(--font-mono); font-size:13px; color:var(--code-fg); overflow-x:auto; margin:12px 0; position:relative; }
.cmd-box::before { content:"$"; position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--accent); }
.cmd-box code { padding-left:18px; display:block; }
.flow-step { display:flex; gap:16px; padding:16px 0; position:relative; }
.flow-step:not(:last-child)::before { content:""; position:absolute; left:22px; top:56px; bottom:-16px; width:2px; background:linear-gradient(180deg,var(--accent),var(--border)); }
.flow-num { width:44px; height:44px; border-radius:50%; background:var(--accent); color:#0b0d12; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:16px; flex-shrink:0; z-index:1; }
.flow-content { flex:1; padding-top:4px; }
.flow-title { font-weight:600; font-size:15px; }
.flow-desc { color:var(--muted); font-size:13px; margin-top:4px; }
.flow-cmd { margin-top:8px; }
.legend { display:flex; flex-wrap:wrap; gap:12px; margin-top:16px; }
.legend-item { display:flex; align-items:center; gap:8px; font-size:13px; color:var(--muted); }
.legend-dot { width:10px; height:10px; border-radius:50%; }
.timeline { display:grid; grid-template-columns:120px 1fr; gap:8px 24px; font-size:14px; }
.timeline-date { color:var(--muted); font-family:var(--font-mono); font-size:12px; text-align:right; }
.timeline-event { color:var(--fg); }
.timeline-event strong { color:var(--accent); }
.note { background:var(--accent-dim); border:1px solid var(--accent); border-radius:8px; padding:16px; margin-top:24px; font-size:14px; }
.note strong { color:var(--accent); }
.print-btn { position:fixed; bottom:24px; right:24px; background:var(--card); border:1px solid var(--border); color:var(--fg); padding:12px 20px; border-radius:10px; cursor:pointer; font-family:var(--font-sans); font-size:14px; display:flex; align-items:center; gap:8px; transition:all .2s; z-index:100; }
.print-btn:hover { background:var(--accent); color:#0b0d12; border-color:var(--accent); }
@media print { .print-btn { display:none; } body { padding:0; background:white; color:black; } .card { break-inside:avoid; box-shadow:none; border:1px solid #ddd; } }
@media (max-width:640px) { .timeline { grid-template-columns:1fr; } .timeline-date { text-align:left; margin-bottom:-8px; } }
table { width:100%; border-collapse:collapse; font-size:14px; }
th, td { padding:12px 16px; border-bottom:1px solid var(--border); text-align:left; }
th { font-weight:600; }
tr:last-child td { border-bottom:none; }
code { font-family:var(--font-mono); font-size:0.9em; background:var(--code); padding:2px 6px; border-radius:4px; }
pre { background:var(--code); border:1px solid var(--border); border-radius:8px; padding:16px; overflow-x:auto; margin:12px 0; }
pre code { background:none; padding:0; font-size:13px; color:var(--code-fg); }
ul { list-style:none; }
ul li { padding-left:1.5em; position:relative; }
ul li::before { content:"•"; position:absolute; left:0; color:var(--accent); }
hr { border:none; border-top:1px solid var(--border); margin:24px 0; }
p { margin-bottom:12px; }
strong { color:var(--fg); }
</style>
</head>
<body>
<div class="container">
${body}
<button class="print-btn" onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
</div>
<script>
document.addEventListener('keydown',(e)=>{if(e.metaKey&&e.key==='p'){e.preventDefault();window.print();}});
</script>
</body>
</html>`;

function enhanceHtml(html) {
  // Post-process to add badges, cards, flow steps, etc. based on content patterns
  return html
    // Tables → styled tables (already handled by CSS)
    // Badges in text: [FREE], [PAID], [WAIT] → span.badge
    .replace(/\[FREE\]/g, '<span class="badge badge-free">Grátis</span>')
    .replace(/\[PAID\]/g, '<span class="badge badge-paid">Pago*</span>')
    .replace(/\[WAIT\]/g, '<span class="badge badge-wait">Aguardando</span>')
    // Agent cards: lines starting with "### Agent:" pattern
    .replace(/^### (Codex|Antigravity|OpenCode|DeepSeek DSH|Claude Code|Grok)\n/gm, '<article class="card"><div class="card-header"><span class="card-title">$1</span>')
    // Timeline rows
    .replace(/\| (Renovação|Check) \| ([^|]+) \|/g, '<span class="timeline-date">$1</span><span class="timeline-event">$2</span>')
    // Note block
    .replace(/^> 📌 (.+)$/gm, '<div class="note"><strong>📌 $1</strong></div>')
    // Flow steps
    .replace(/^#### (\d+)\. (.+)$/gm, '<div class="flow-step"><div class="flow-num">$1</div><div class="flow-content"><div class="flow-title">$2</div>')
    .replace(/^\*\*(.+)\*\*$/gm, '<div class="flow-desc"><strong>$1</strong></div>')
    // Rule cards
    .replace(/^\d+\. \*\*(.+)\*\* — (.+)$/gm, '<li class="card" style="border-left:3px solid var(--accent)"><strong>$1</strong> — $2</li>');
}

function build() {
  const markdown = fs.readFileSync(MD_PATH, 'utf-8');
  let html = md.render(markdown);
  html = enhanceHtml(html);
  html = template(html);
  fs.writeFileSync(HTML_PATH, html);
  console.log(`✅ Built ${HTML_PATH}`);
}

build();