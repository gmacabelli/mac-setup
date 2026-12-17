#!/usr/bin/env node
/**
 * Auto-update badges in multi-agent-guide.html based on `agent-team status` output.
 * Reads the HTML, updates badge classes/text for agents in rotation, writes back.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const HTML_PATH = path.join(ROOT, 'multi-agent-guide.html');

function getAgentStatus() {
  try {
    const output = execSync('agent-team status', { encoding: 'utf-8', cwd: ROOT });
    return output;
  } catch (e) {
    console.error('❌ Failed to run agent-team status:', e.message);
    return '';
  }
}

function parseStatus(output) {
  const status = {};
  // Parse rotation agents section
  const rotationMatch = output.match(/Agentes em Rotação.*?---/s);
  if (rotationMatch) {
    const section = rotationMatch[0];
    // Claude Code
    const claudeMatch = section.match(/Claude Code.*?badge-wait|badge-free|badge-paid/);
    if (claudeMatch) {
      status.claude = section.includes('badge-free') ? 'free' : section.includes('badge-paid') ? 'paid' : 'wait';
    }
    // Grok
    const grokMatch = section.match(/Grok.*?badge-wait|badge-free|badge-paid/);
    if (grokMatch) {
      status.grok = section.includes('badge-free') ? 'free' : section.includes('badge-paid') ? 'paid' : 'wait';
    }
  }
  return status;
}

function updateHtml(html, status) {
  let updated = html;

  // Update Claude Code badge
  if (status.claude) {
    const badgeClass = status.claude === 'free' ? 'badge-free' : status.claude === 'paid' ? 'badge-paid' : 'badge-wait';
    const badgeText = status.claude === 'free' ? 'Grátis' : status.claude === 'paid' ? 'Pago*' : 'Aguardando';
    updated = updated.replace(
      /<article class="card">\s*<div class="card-header"><span class="card-title">Claude Code<\/span><span class="badge badge-\w+">[^<]+<\/span>/,
      `<article class="card"><div class="card-header"><span class="card-title">Claude Code</span><span class="badge ${badgeClass}">${badgeText}</span>`
    );
  }

  // Update Grok badge
  if (status.grok) {
    const badgeClass = status.grok === 'free' ? 'badge-free' : status.grok === 'paid' ? 'badge-paid' : 'badge-wait';
    const badgeText = status.grok === 'free' ? 'Grátis' : status.grok === 'paid' ? 'Pago*' : 'Aguardando';
    updated = updated.replace(
      /<article class="card">\s*<div class="card-header"><span class="card-title">Grok<\/span><span class="badge badge-\w+">[^<]+<\/span>/,
      `<article class="card"><div class="card-header"><span class="card-title">Grok</span><span class="badge ${badgeClass}">${badgeText}</span>`
    );
  }

  return updated;
}

function main() {
  const html = fs.readFileSync(HTML_PATH, 'utf-8');
  const statusOutput = getAgentStatus();
  const status = parseStatus(statusOutput);
  const updatedHtml = updateHtml(html, status);

  if (updatedHtml !== html) {
    fs.writeFileSync(HTML_PATH, updatedHtml);
    console.log('✅ Badges updated:', status);
  } else {
    console.log('ℹ️ No badge changes needed');
  }
}

main();