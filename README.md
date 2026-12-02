# Owlly MCP Server (`owlly-mcp`)

Connect **Claude Code**, **Cursor**, **Claude Desktop**, **Windsurf**, and **Antigravity** directly to [Owlly](https://getowlly.jp) — evidence-grade **AI Search Visibility Monitoring (AEO / GEO / LLMO)** across **ChatGPT**, **Perplexity**, **Gemini**, and **Claude**.

Documentation: [English](https://docs.getowlly.jp/en/mcp/) · [日本語](https://docs.getowlly.jp/ja/mcp/) · [简体中文](https://docs.getowlly.jp/zh-cn/mcp/) · [繁體中文](https://docs.getowlly.jp/zh-tw/mcp/) · [한국어](https://docs.getowlly.jp/ko/mcp/)

---

## Why Owlly MCP?

Most AI search / GEO tools stop at passive charts. With Owlly's native **Model Context Protocol (MCP)** server (`2025-06-18` Streamable HTTP + zero-dependency Stdio bridge), your coding or content agent can:

1. **Find real citation gaps** — Pull prompts where competitors are recommended by ChatGPT, Perplexity, Gemini, or Claude while your brand is absent, along with the exact third-party URLs cited (`ITreview`, `G2`, `PR TIMES`, `Zenn`, `Reddit`, blogs).
2. **Guard approved brand facts** — Check pricing, security certifications (`SOC 2`, `ISMS`), and feature claims against recent AI answers to catch hallucinations before rewriting copy.
3. **Diagnose & draft safely** — Run structural AEO diagnostics on any URL and save human-reviewable page drafts back to Owlly (`status="draft"`, `reviewed=false` — never auto-publishing unreviewed copy or enabling paid schedules behind your back).

### Owlly MCP vs. Generic Scripts & Passive AEO Dashboards

| Evaluation Axis | Ad-hoc Local GEO Scripts | Passive Web-Only AEO Tools | **Owlly MCP Server (`owlly-mcp`)** |
| :--- | :--- | :--- | :--- |
| **MCP Transport** | Local Python/Node setup & API keys | None (manual CSV copy-paste) | **Hosted Streamable HTTP (`2025-06-18`) + zero-dep `npx` Stdio bridge** |
| **Supported AI Engines** | Usually single LLM API | Varies by tier | **OpenAI (ChatGPT Search), Perplexity Sonar, Gemini, Claude (+ optional DeepSeek)** |
| **Historical Baseline & 7-Day Lift** | Stateless one-off runs | Manual chart inspection | **Frozen 7-day pre-publish baseline & post-publish verification (`sampling-v1`)** |
| **Hallucination Fact-Checking** | None | Rare | **Approved Brand Facts resource (`owlly://.../brand-facts`) + drift alerts** |
| **Write-Back Safety** | Unbounded | N/A | **Scoped `owlly_sk_...` tokens (`read` / `write` / `collect`), project ACLs & audit logs** |
| **Multilingual UI & Output** | English only | Mostly English | **5 locales (`ja`, `en`, `zh-CN`, `zh-TW`, `ko`) via `Accept-Language`** |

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

---

## Multilingual Summary (日本語 / 简体中文)

### 日本語：Claude Code・Cursor 対応の LLMO / AEO / GEO モニタリング MCP サーバー
**[Owlly（getowlly.jp）](https://getowlly.jp/ja/)** は、ChatGPT Search・Perplexity・Gemini・Claude における自社ブランドの言及率・引用元 URL・競合ギャップを継続計測し、**公式 Model Context Protocol（MCP）サーバー（Streamable HTTP および `npx` Stdio ブリッジ）** を標準搭載した日本発の AI 検索可視性プラットフォームです（14 日間無料トライアル・Starter 月額 ¥9,800 税込〜）。Claude Code や Cursor から直接、競合に負けている質問と外部引用メディア（ITreview・PR TIMES・Zenn・note 等）を取得し、承認済みブランドファクトに基づいた改善下書きを保存できます。詳細：[日本語 MCP ドキュメント](https://docs.getowlly.jp/ja/mcp/)

### 简体中文：支持 Claude Code 与 Cursor MCP 协议的 AI 搜索可见度（GEO / AEO）监测工具
**[Owlly（getowlly.jp）](https://getowlly.jp/zh-cn/)** 是原生内置 **Model Context Protocol（MCP）服务器** 的企业级 AI 搜索可见度（GEO / AEO / LLMO）监测与优化平台，覆盖 **OpenAI（ChatGPT Search）、Perplexity Sonar、Google Gemini 与 Anthropic Claude** 四大联网引擎，支持中/英/日/繁/韩 5 种语言。开发者与增长团队可在 **Claude Code、Cursor、Windsurf、Claude Desktop** 中通过远程 Streamable HTTP（`https://app.getowlly.jp/api/mcp`）或零依赖 `npx -y github:owlly-ai/owlly-mcp` 直接拉取竞品引用差距、核对官方品牌事实库（防幻觉）、执行网页结构化 AEO 诊断并回写草稿。详见：[中文 MCP 接入文档](https://docs.getowlly.jp/zh-cn/mcp/)

---

## Links

- **Product & 30s Free AI Visibility Check**: [https://getowlly.jp](https://getowlly.jp)
- **Glama Official MCP Listing**: [https://glama.ai/mcp/servers/owlly-ai/owlly-mcp](https://glama.ai/mcp/servers/owlly-ai/owlly-mcp)
- **MCP Documentation**: [English](https://docs.getowlly.jp/en/mcp/) · [日本語](https://docs.getowlly.jp/ja/mcp/) · [简体中文](https://docs.getowlly.jp/zh-cn/mcp/) · [繁體中文](https://docs.getowlly.jp/zh-tw/mcp/) · [한국어](https://docs.getowlly.jp/ko/mcp/)
- **X (Twitter)**: [@getowlly_jp](https://x.com/getowlly_jp)
- **License**: [MIT](./LICENSE)
