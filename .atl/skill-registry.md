# Skill Registry — kiogloss_frontend

Generated: 2026-03-12

## Project-Level Skills (`.agents/skills/`)

| Name | Description | Triggers |
|------|-------------|----------|
| `tailwind-design-system` | Build scalable design systems with Tailwind CSS v4, design tokens, component libraries, and responsive patterns. | Creating component libraries, implementing design systems, standardizing UI patterns, Tailwind v4 work |
| `vercel-react-best-practices` | React performance optimization guidelines from Vercel Engineering (40+ rules across 8 categories). | Writing, reviewing, or refactoring React components; data fetching; bundle optimization; performance improvements |
| `frontend-design` | Create distinctive, production-grade frontend interfaces with high design quality. | Building web components, pages, dashboards, landing pages, HTML/CSS layouts, or styling/beautifying any web UI |
| `web-design-guidelines` | Review UI code for Web Interface Guidelines compliance. | "review my UI", "check accessibility", "audit design", "review UX", "check my site against best practices" |

## User-Level Skills (`~/.config/opencode/skills/`)

| Name | Description | Triggers |
|------|-------------|----------|
| `find-skills` | Helps users discover and install agent skills. | "how do I do X", "find a skill for X", "is there a skill that can..." |
| `sdd-init` | Initialize Spec-Driven Development context in any project. | `/sdd-init`, "iniciar sdd", "openspec init" |
| `sdd-explore` | Explore and investigate ideas before committing to a change. | `/sdd-explore <topic>` |
| `sdd-propose` | Create a change proposal with intent, scope, and approach. | `/sdd-propose` phase |
| `sdd-spec` | Write specifications with requirements and scenarios. | `/sdd-spec` phase |
| `sdd-design` | Create technical design document with architecture decisions. | `/sdd-design` phase |
| `sdd-tasks` | Break down a change into an implementation task checklist. | `/sdd-tasks` phase |
| `sdd-apply` | Implement tasks from the change, writing actual code. | `/sdd-apply` phase |
| `sdd-verify` | Validate that implementation matches specs, design, and tasks. | `/sdd-verify` phase |
| `sdd-archive` | Sync delta specs to main specs and archive a completed change. | `/sdd-archive` phase |
| `skill-creator` | Creates new AI agent skills. | Creating new skill, adding agent instructions |
| `go-testing` | Go testing patterns including Bubbletea TUI testing. | Writing Go tests, using teatest |

## Project Convention Files

| File | Type |
|------|------|
| `.agents/skills/vercel-react-best-practices/AGENTS.md` | React best practices rule set (auto-injected by host) |

## Usage Notes

- **Skill deduplication**: Project-level skills override user-level skills of the same name
- **Auto-load**: Load relevant skill(s) BEFORE writing code when context matches triggers
- **SDD workflow**: User-level `sdd-*` skills handle all SDD phases via the orchestrator
