# MAC SETUP — Agent Instructions

## Referência Rápida

**Guia Multi-Agente:** [`multi-agent-guide.html`](multi-agent-guide.html) — pool de 7 agentes, roteamento, comandos `agent-team`, regras anti-paralelismo Orca.

## Uso

```bash
# Ver guia no browser
open multi-agent-guide.html

# Rebuild a partir do Markdown
cd scripts && npm run build

# Atualizar badges (Claude/Grok status)
cd scripts && npm run update-badges
```

## Deploy

Push para `main` → GitHub Pages publica automaticamente via workflow `.github/workflows/pages.yml`.