# ByteSerix Hub & DevToolbox

[![CI](https://github.com/byteserix/byteserix-hub/actions/workflows/ci.yml/badge.svg)](https://github.com/byteserix/byteserix-hub/actions/workflows/ci.yml)

Local-first developer studio hub and utility workbench built under **ByteSerix**. Every tool runs entirely in the browser — inputs never leave your machine, no backend endpoints, no tracking.

**Live:** [https://byteserix-hub.vercel.app](https://byteserix-hub.vercel.app)

## Tools (v1.0)

| # | Code | Tool | Route |
|---|------|------|-------|
| 01 | `JSON` | JSON / YAML / TOML Converter | `/tools/format-convert` |
| 02 | `JWT` | JWT Decoder & Inspector | `/tools/jwt` |
| 03 | `RGX` | Regex Tester & Reference | `/tools/regex` |
| 04 | `CRN` | Cron Builder & Reader | `/tools/cron` |
| 05 | `ENC` | Base64 / URL / HTML Encoder | `/tools/encode` |
| 06 | `GEN` | ID, Hash & Password Generator | `/tools/generators` |
| 07 | `DIF` | Text & JSON Diff Comparator | `/tools/diff` |
| 08 | `TIM` | Unix Timestamp & Timezone Matrix | `/tools/timestamp` |

## Workbench Features

- **Zero network payload:** All parsing, crypto (`Web Crypto API`), diffing, and encoding run client-side.
- **Command Palette (`Ctrl+K` / `⌘K`):** Jump to any tool, page, or theme toggle from the keyboard.
- **Pinned favorites & theme:** Stored locally in `localStorage` (`Drafting Paper` light / `Carbon Bench` dark).
- **Pure, tested engines:** Each tool engine lives in `src/lib/tools/` with Vitest unit test coverage.

## Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + CSS variable design tokens
- **Fonts:** Space Grotesk, IBM Plex Sans, JetBrains Mono (`next/font/google`)
- **Libraries:** `js-yaml`, `smol-toml`, `diff`, `lucide-react`
- **Testing:** Vitest

## Local Development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

```bash
pnpm typecheck   # tsc --noEmit
pnpm lint        # eslint
pnpm test        # vitest run
pnpm build       # next build
```

## License

MIT — see [LICENSE](./LICENSE).
