# Guia Multi-Agente — Setup MAC

Como usar o pool de 6 agentes (4 disponíveis + 2 em rotação) no Orca / Cursor / Codex / Antigravity / OpenCode.

---

## Agentes Disponíveis Hoje

| Agente | Tipo | Modelo | Papel |
|--------|------|--------|-------|
| **Codex** | Grátis | `gpt-5.3-codex-high` (assinatura) | Worker principal — código, refatoração, testes, Git, Next.js, Playwright |
| **Antigravity** | Grátis | `gemini-4-neon-high` (pool Gemini) | UI/Design — CSS, Tailwind, design system, acessibilidade, QA visual |
| **OpenCode** | Grátis | `nemotron-3-ultra-free` (OpenRouter `:free`) | Coordenação, automações, triagem, inventários, tasks paralelas |
| **DeepSeek DSH** | Pago* | `deepseek-v4-pro-0813` (OpenRouter $0.66/$1.98) | Raciocínio profundo, arquitetura, debug complexo, decisões difíceis |

* Já autorizado via `--permitir-pago`. Claude e Grok renovam automaticamente (ver timeline).

---

## Agentes em Rotação (Auto-Revalidação Ativa)

| Agente | Status | Papel | Próxima Verificação |
|--------|--------|-------|---------------------|
| **Claude Code** | Aguardando | Planejar, arquitetura, raciocínio, implementação complexa | 20/12/2026 04:00 (cota semanal) + a cada 30 min via LaunchAgent |
| **Grok** | Aguardando | Contexto longo, raciocínio, implementação | Diário às 04:00 + a cada 30 min via LaunchAgent |

---

## Cursor — Editor (LLM bloqueado sem pagamento)

Modelo atual `gpt-5.3-codex` exige billing. 3 opções imediatas:

### A. Trocar p/ "Other Models"
⌘⇧P → "Cursor: Select Model" → Other Models → procurar tier grátis

### B. OpenRouter free no Cursor
Se aceitar custom endpoint:
- `z-ai/glm-5.3:free`
- `nemotron-local/nemotron-3-ultra-free`
- `nvidia/nemotron-3.5-super-vl:free`

### C. Cursor só como editor ✅ ATIVA (até 20/12)
Código no Cursor, LLM via terminal/Orca (Codex, Antigravity, OpenCode)

### D. Adicionar pagamento
Settings → Account → Billing → cartão

---

## Como Despachar Tarefas (Manual — Roteamento Explícito)

1. **Identifique o tipo da tarefa** — Use a tabela abaixo para classificar
2. **Execute o comando correspondente**
   ```bash
   agent-team run --tipo <TIPO> "sua tarefa em linguagem natural"
   ```
3. **Home (esta aba) coordena** — Worker executa → devolve branch/status/resultado → Home faz merge → próxima tarefa
4. **Valide se necessário**
   ```bash
   agent-team ask claude "revise esta PR"
   agent-team ask codex "teste isso"
   ```

---

## Tabela de Roteamento — Qual `--tipo` Usar

| Se a tarefa contém… | Tipo | Agente | Exemplo |
|---------------------|------|--------|---------|
| `corrigir, ajustar, bug, typo, refatorar pequeno` | `implementar` | Codex / OpenCode | "corrigir leak no auth middleware" |
| `criar, implementar, build, feature, componente` | `implementar` | Codex / OpenCode | "criar hook useDebounce com testes" |
| `arquitetura, design, escolher stack, tradeoff, ADR` | `planejar` | Claude / Codex | "comparar Prisma vs Drizzle pro projeto" |
| `UI, CSS, Tailwind, design system, acessibilidade` | `ui` | Antigravity | "refatorar design tokens p/ Tailwind v4" |
| `por que, analisar, comparar, otimizar, debug profundo` | `raciocinio` | DSH (`--permitir-pago`) | "por que LCP está 4.2s no dashboard" |
| `testes, cobertura, TDD, e2e` | `implementar` | Codex / OpenCode | "aumentar cobertura de auth p/ 90%" |

---

## Comandos Úteis

### Despachar & Consultar
```bash
agent-team run --tipo implementar "tarefa"
agent-team run --tipo planejar "tarefa"
agent-team run --tipo ui "tarefa"
agent-team run --tipo raciocinio --permitir-pago "tarefa"
agent-team ask claude "pergunta"
agent-team ask codex "pergunta"
agent-team ask nemotron "pergunta"
agent-team ask deepseek-r1 "pergunta"
```

### Status & Logs
```bash
agent-team status
tail -f ~/.claude/handoffs/MAC\ SETUP/revalidator.log
orca agent list --json
orca agent send <id> "prompt"
agent-team handoff nemotron "estado"
agent-team post nemotron "msg"
```

---

## Regras de Ouro (Anti-Paralelismo Orca)

1. **1 Home apenas** — esta aba coordena/faz merge
2. **1 worker por item** — nunca 2 no mesmo checkout
3. **Pare o anterior** — `orchestration worker-stop` antes de passar bastão
4. **Comente estado** — branch, uncommitted, próximo passo no item
5. **Não confunda créditos** — ElevenLabs ≠ cota de IA

---

## Próximos Marcos Automáticos

- **20/12 04:00** — Claude renova (revalidator loga ✅)
- **Diário 04:00** — Grok check (revalidator loga ✅)
- **Cursor** — Rota C (só editor) até 20/12; revisitar nessa data, se "Other Models" free funcionar vira 5º worker livre
