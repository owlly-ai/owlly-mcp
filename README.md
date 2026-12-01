# Owlly MCP Server (`owlly-mcp`)

Connect **Claude Code**, **Cursor**, **Claude Desktop**, **Windsurf**, and **Antigravity** directly to [Owlly](https://getowlly.jp) — evidence-grade **AI Search Visibility Monitoring (AEO / GEO / LLMO)** across **ChatGPT**, **Perplexity**, **Gemini**, and **Claude**.

Documentation: [English](https://docs.getowlly.jp/en/mcp/) · [日本語](https://docs.getowlly.jp/ja/mcp/) · [简体中文](https://docs.getowlly.jp/zh-cn/mcp/) · [繁體中文](https://docs.getowlly.jp/zh-tw/mcp/) · [한국어](https://docs.getowlly.jp/ko/mcp/)

---

## Why Owlly MCP?

Most AI search / GEO tools stop at passive charts. With Owlly's native **Model Context Protocol (MCP)** server (`2025-06-18` Streamable HTTP + zero-dependency Stdio bridge), your coding or content agent can:

1. **Find real citation gaps** — Pull prompts where competitors are recommended by ChatGPT, Perplexity, Gemini, or Claude while your brand is absent, along with the exact third-party URLs cited (`ITreview`, `G2`, `PR TIMES`, `Zenn`, `Reddit`, blogs).
2. **Guard approved brand facts** — Check pricing, security certifications (`SOC 2`, `ISMS`), and feature claims against recent AI answers to catch hallucinations before rewriting copy.
3. **Diagnose & draft safely** — Run structural AEO diagnostics on any URL and save human-reviewable page drafts back to Owlly (`status="draft"`, `reviewed=false` — never auto-publishing unreviewed copy or enabling paid schedules behind your back).

---

## 15-Second Setup

1. Sign in to [app.getowlly.jp](https://app.getowlly.jp) (14-day free trial, no credit card required).
2. Go to **Settings → API & MCP** and create a workspace token (`owlly_sk_...`).

### Option A: Streamable HTTP (Recommended — Claude Code, Cursor, Windsurf, Antigravity)

**Claude Code CLI:**

```sh
claude mcp add --transport http owlly "https://app.getowlly.jp/api/mcp" \
  --header "Authorization: Bearer owlly_sk_YOUR_TOKEN"
```

**Cursor / Windsurf / Antigravity (`mcp.json`):**

```json
{
  "mcpServers": {
    "owlly": {
      "type": "http",
      "url": "https://app.getowlly.jp/api/mcp",
      "headers": {
        "Authorization": "Bearer owlly_sk_YOUR_TOKEN",
        "Accept-Language": "en"
      }
    }
  }
}
```

*(Supported `Accept-Language` values: `ja`, `en`, `zh-CN`, `zh-TW`, `ko`.)*

### Option B: Stdio Bridge (`npx` — Claude Desktop & stdio-only clients)

Requires Node.js 18+ (zero external npm dependencies):

```json
{
  "mcpServers": {
    "owlly": {
      "command": "npx",
      "args": ["-y", "github:owlly-ai/owlly-mcp"],
      "env": {
        "OWLLY_API_KEY": "owlly_sk_YOUR_TOKEN",
        "OWLLY_LOCALE": "en"
      }
    }
  }
}
```

---

## Included Capabilities (12 Tools · 2 Resources · 2 Prompts)

### `read` Scope Tools *(Included on Trial, Starter, Growth & Agency)*
| Tool | Description |
| :--- | :--- |
| `owlly_workspace_overview` | Inspect workspace plan, effective token scopes, observation quota usage, and projects. |
| `owlly_get_visibility_report` | Compute AI search coverage, share of voice, citation domains/categories, daily trends, and engine breakdown. |
| `owlly_find_competitive_gaps` | Find buyer-intent prompts where competitors appear without your brand, plus cited third-party URLs. |
| `owlly_inspect_runs` | Read full grounded AI answers, citations, and brand mentions for specific run IDs. |
| `owlly_get_brand_facts` | Fetch approved brand truth cards, 30-day hallucination alerts, and prompt stability scores. |
| `owlly_list_prompts` | List monitored prompts, tags, target countries/languages, and cadences. |
| `owlly_get_optimization_status` | Check optimization tasks (7-day baseline vs. post-publish delta) and content page drafts. |

### `write` Scope Tools *(Growth, Agency & Self-Hosted)*
| Tool | Description |
| :--- | :--- |
| `owlly_diagnose_html` | Diagnose live URL or local HTML for AEO/GEO readiness and optionally save as a draft page. |
| `owlly_save_page_draft` | Save revised title/description/heading/body as `status="draft"` (`reviewed=false`) for human review. |
| `owlly_create_optimization_task` | Create a tracked optimization task linked to a competitive gap with a frozen 7-day baseline. |
| `owlly_manage_prompts_and_facts` | Register paused draft prompts (`enabled=false`) or approved brand fact cards. |

### `collect` Scope Tool *(Growth, Agency & Self-Hosted)*
| Tool | Description |
| :--- | :--- |
| `owlly_run_prompt_sampling` | Queue immediate live sampling with atomic PostgreSQL quota reservation. |

### Resources & Guided Prompts
- **Resources**:
  - `owlly://projects/{project_id}/brand-facts` (`application/json`)
  - `owlly://projects/{project_id}/optimization-report` (`text/markdown`)
- **Prompts**:
  - `weekly-aeo-brief` — Generate an evidence-backed weekly visibility & citation brief.
  - `rewrite-for-citation-gap` — Check brand facts, inspect competitor gap runs, diagnose HTML, and save a verified draft.

---

## Security & Governance

- **Scoped & Project-Bounded Tokens**: Restrict each `owlly_sk_...` token to `read`, `write`, or `collect` scopes and specific `allowed_project_ids`.
- **Dynamic Entitlement & Role Clamping**: Downgraded plans or demoted members automatically clamp existing tokens to `read` in real time.
- **Full Audit Trail**: Every MCP call is logged in **Settings → API & MCP → Access Logs**.

## Links

- **Product & 30s Free AI Visibility Check**: [https://getowlly.jp](https://getowlly.jp)
- **MCP Documentation**: [https://docs.getowlly.jp/en/mcp/](https://docs.getowlly.jp/en/mcp/) · [日本語ドキュメント](https://docs.getowlly.jp/ja/mcp/)
- **X (Twitter)**: [@getowlly_jp](https://x.com/getowlly_jp)
- **License**: [MIT](./LICENSE)
