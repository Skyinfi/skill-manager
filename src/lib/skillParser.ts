import YAML from "yaml";
import type { Skill, SkillFrontmatter } from "../types";

export type { SkillFrontmatter };
export type SkillFileContent = {
  frontmatter: SkillFrontmatter | null;
  body: string;
};

export const skillMdTemplate = `---
name: my-command
description: 这个命令做什么。用于 [触发条件]。
argument-hint: [可选参数]
allowed-tools: Bash(npm *), Read, Grep
---

# Command Title

## 上下文

- 当前分支：!\`git branch --show-current\`
- 相关文件：@package.json

## 指令

1. 第一步
2. 第二步，参数：$ARGUMENTS
3. 第三步

## 输出格式

- 如何格式化回复
- 需要包含什么
`;

function defaultFrontmatter(path?: string): SkillFrontmatter {
  return {
    id: "",
    agentId: "",
    name: "",
    description: "",
    category: "other",
    status: "draft",
    tags: [],
    params: [],
    filePath: path ?? "",
    callCount: 0,
    avgLatencyMs: 0,
    createdAt: "1970-01-01T00:00:00.000Z",
    updatedAt: "1970-01-01T00:00:00.000Z",
  };
}

function splitFrontmatter(contents: string): SkillFileContent {
  const normalized = contents.replace(/\r\n/g, "\n");
  const trimmed = normalized.trimStart();
  if (!trimmed.startsWith("---")) return { frontmatter: null, body: contents.trim() };
  const rest = trimmed.slice(3).replace(/^\n/, "");
  let delimiterIndex: number;
  if (rest.includes("\n---\n")) {
    delimiterIndex = rest.indexOf("\n---\n");
  } else if (rest.includes("\n---")) {
    delimiterIndex = rest.indexOf("\n---");
  } else {
    return { frontmatter: null, body: contents.trim() };
  }
  const raw = rest.slice(0, delimiterIndex);
  const body = rest.slice(delimiterIndex + 4).replace(/^\n/, "").trim();
  const frontmatter = parseFrontmatter(raw);
  return { frontmatter, body };
}

function normalizeToStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

function toNumber(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function parseFrontmatter(raw: string): SkillFrontmatter | null {
  try {
    const parsed = YAML.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const map = parsed as Record<string, unknown>;
    return {
      ...defaultFrontmatter(),
      id: String(map.id ?? ""),
      agentId: String(map.agentId ?? map.agent_id ?? ""),
      name: String(map.name ?? ""),
      description: String(map.description ?? ""),
      category: String(map.category ?? "other"),
      status: String(map.status ?? "draft"),
      tags: normalizeToStringArray(map.tags),
      params: Array.isArray(map.params) ? (map.params as Skill["params"]) : [],
      filePath: String(map.filePath ?? map.file_path ?? ""),
      callCount: toNumber(map.callCount),
      avgLatencyMs: toNumber(map.avgLatencyMs ?? map.avg_latency_ms),
      createdAt: String(map.createdAt ?? map.created_at ?? "1970-01-01T00:00:00.000Z"),
      updatedAt: String(map.updatedAt ?? map.updated_at ?? "1970-01-01T00:00:00.000Z"),
    };
  } catch {
    return null;
  }
}

export function validateFrontmatter(fm: Partial<SkillFrontmatter> | null): string[] {
  if (!fm) return ["frontmatter 为空"];
  const errors: string[] = [];
  if (!fm.name?.trim()) errors.push("name 缺失");
  if (!fm.description?.trim()) errors.push("description 缺失");
  return errors;
}

export function parseSkillMd(contents: string, filePath?: string): SkillFileContent {
  const parsed = splitFrontmatter(contents);
  if (!parsed.frontmatter) return { frontmatter: null, body: contents.trim() };
  return {
    frontmatter: { ...parsed.frontmatter, filePath: filePath ?? parsed.frontmatter.filePath },
    body: parsed.body,
  };
}

export function buildSkillMd(skill: Skill, body?: string) {
  const payload = {
    name: skill.name,
    description: skill.description,
  };
  const frontmatter = `---\n${YAML.stringify(payload).trim()}\n---`;
  const implementation = body ?? skill.description;
  return `${frontmatter}\n\n# ${skill.name}\n\n## Description\n\n${skill.description}\n\n## Implementation\n\n${implementation}\n`;
}
