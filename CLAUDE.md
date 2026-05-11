# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SkillHub Skill Manager — a Tauri 2 desktop app for managing AI agent skills. Skills are stored as `SKILL.md` files with YAML frontmatter on disk. Agents are persisted in `agents.json`. The UI is in Chinese (zh-CN).

## Commands

```bash
npm run dev          # Vite dev server only (frontend)
npm run build        # tsc + vite build (frontend only)
npm run tauri dev    # Full Tauri dev (frontend + Rust backend, port 1420)
npm run tauri build  # Production desktop build
```

No test framework or linter is configured. There are no `test`, `lint`, or `format` scripts.

## Architecture

### Two-layer design: React frontend ↔ Tauri (Rust) backend

**Frontend** (`src/`):
- `store/index.ts` — Zustand store with `persist` middleware. Single source of truth for all UI state (agents, skills, selection, filters). Seed data is embedded as fallback. Persists `selectedAgentId`, `selectedSkillId`, `searchQuery`, `activeCategory`, `skillDirPath` to localStorage under key `"skillhub-ui"`.
- `lib/tauri.ts` — Thin wrappers around `@tauri-apps/api/core` `invoke()` calls. Every disk operation goes through here.
- `lib/skillParser.ts` — Client-side SKILL.md frontmatter parsing/building. Has a custom YAML parser fallback when `globalThis.YAML` is unavailable. Used for preview/payload generation without hitting the backend.
- `lib/skillParam.ts` — Form validation logic for skill parameters (key format, type constraints, options JSON parsing).
- `hooks/useSkills.ts` — Derived state: `useFilteredSkills()` filters by agent + category + search; `useSelectedSkill()` resolves the active skill.
- `components/` — `AgentSidebar` (agent list + management), `SkillGrid` + `SkillCard` (grid view), `SkillDetail` (detail panel), `modals/` (NewSkillModal, EditSkillModal), `common/` (Button, Input, Badge, Modal, ParamEditor, etc.).

**Backend** (`src-tauri/src/lib.rs`):
- All Tauri commands are registered in `run()` via `generate_handler![]`.
- `load_skills(dir_path)` — Recursively finds `SKILL.md` files, parses YAML frontmatter via `serde_yaml`, merges with `agents.json`. Falls back to seed snapshot if directory is empty or missing.
- `save_skill(skill, dir_path)` — Writes `SKILL.md` to `{dir_path}/{agentId}/{skillId}/SKILL.md`, updates `agents.json`.
- `delete_skill_file(...)` — Removes the SKILL.md file and cleans up `agents.json`.
- `run_skill(...)` — Looks up the skill file on disk, extracts the `## Implementation` section, returns a preview. This is a "dry run" — it does not execute the skill logic.
- `save_agents` / `load_agents` — CRUD for `agents.json` in the skill directory.
- `get_default_skill_dir()` — Returns `{dirs::data_local_dir()}/skillhub`.
- All struct fields use `#[serde(rename_all = "camelCase")]` for JS interop.

### Skill file format (SKILL.md)

```
---
id: skill-id
agentId: agent-id
name: Skill Name
description: short description
category: retrieval|file|api|data|code|other
status: active|draft|disabled
tags: [tag1, tag2]
params: [{key, label, type, value, options?, description?, required}]
filePath: ""
callCount: 0
avgLatencyMs: 0
createdAt: ISO8601
updatedAt: ISO8601
---

# Skill Name

## Description

short description

## Implementation

Implementation details here.
```

### Key type definitions (`src/types/index.ts`)

`Skill`, `Agent`, `SkillParam`, `SkillStoreSnapshot`, `SkillFrontmatter` — these are the core domain types. The Rust backend mirrors them with identical serde-annotated structs.

## Conventions

- State updates flow: user action → Zustand store action → Tauri `invoke()` → Rust reads/writes disk → store hydrates response.
- Agent CRUD also triggers `persistAgents()` which writes `agents.json` to disk.
- `syncFromDisk()` is called after most write operations to keep the store consistent with disk.
- Component props are passed explicitly from `App.tsx` (no context providers for state — Zustand selectors handle reactivity).
- The `useTauriReady()` hook detects `window.__TAURI__` for graceful degradation in browser-only dev.
