## Project Configuration

- **Language**: TypeScript
- **Package Manager**: bun
- **UI**: shadcn-svelte (Tailwind 4, preset Vega)
- **Add-ons**: mcp, tailwindcss

## Repository layout

| Path | Purpose |
|------|---------|
| `src/lib/components/ui/` | shadcn-svelte primitives (`Button`, `Input`, `Select`, …) |
| `src/lib/components/editor/` | Editor application shell (TipTap layout, sidebar, JSON panel) |
| `src/lib/editor/` | TipTap domain: nodes, extensions, utils, drag-handle |
| `src/lib/docs/` | Manual técnico (capítulos servidos em `/docs`) |
| `src/lib/ir/` | Representação intermediária da página — autoridade visual (prova + PDF) |
| `src/lib/export/` | Cliente diagramador WASM + medida/imagem (render a partir da representação intermediária) |
| `src/routes/layout.css` | Global theme tokens + ProseMirror structural CSS |
| `src/routes/docs/` | Rota do manual técnico |
| `openspec/` | OpenSpec changes and specs |
| `search/` | Notas de pesquisa (fundamentam decisões) |

**Conventions**

- Install UI primitives with `bunx shadcn-svelte add <name>` — config in `components.json`.
- Keep TipTap logic in `$lib/editor`; keep reusable UI in `$lib/components`.
- Do not rewrite `blockDragHandle.ts` as Svelte unless there is a clear need (TipTap DragHandle requires native DOM).
- Docs/specs in Brazilian Portuguese; code and identifiers in English.
- Manual técnico humano em `/docs` — atualize os capítulos em `$lib/docs` quando a arquitetura mudar.

---

You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation. Here's how to use the available tools effectively:

## Available Svelte MCP Tools:

### 1. list-sections

Use this FIRST to discover all available documentation sections. Returns a structured list with titles, use_cases, and paths.
When asked about Svelte or SvelteKit topics, ALWAYS use this tool at the start of the chat to find relevant sections.

### 2. get-documentation

Retrieves full documentation content for specific sections. Accepts single or multiple sections.
After calling the list-sections tool, you MUST analyze the returned documentation sections (especially the use_cases field) and then use the get-documentation tool to fetch ALL documentation sections that are relevant for the user's task.

### 3. svelte-autofixer

Analyzes Svelte code and returns issues and suggestions.
You MUST use this tool whenever writing Svelte code before sending it to the user. Keep calling it until no issues or suggestions are returned.

### 4. playground-link

Generates a Svelte Playground link with the provided code.
After completing the code, ask the user if they want a playground link. Only call this tool after user confirmation and NEVER if code was written to files in their project.
