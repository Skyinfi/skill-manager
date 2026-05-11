import { invoke } from "@tauri-apps/api/core";
import type { Agent, ImportSkillArgs, LoadSkillsArgs, RunSkillArgs, RunSkillResult, SaveSkillArgs, Skill, SkillStoreSnapshot } from "../types";
import { buildSkillMd, skillMdTemplate } from "./skillParser";

export async function loadSkills(args: LoadSkillsArgs) {
  return invoke<SkillStoreSnapshot>("load_skills", { ...args });
}

export async function saveSkill(args: SaveSkillArgs) {
  return invoke<void>("save_skill", { ...args });
}

export async function importSkillFile(args: ImportSkillArgs) {
  return invoke<Skill>("import_skill_file", { ...args });
}

export async function deleteSkillFile(filePath: string, agentId: string, skillId: string, dirPath: string) {
  return invoke<void>("delete_skill_file", { filePath, agentId, skillId, dirPath });
}

export async function runSkill(args: RunSkillArgs) {
  return invoke<RunSkillResult>("run_skill", { ...args });
}

export async function getSkillMdTemplate() {
  return invoke<string>("skill_md_template");
}

export async function buildSkillPayload(skill: Skill) {
  return invoke<string>("build_skill_payload", { skill });
}

export async function getDefaultSkillDir() {
  return invoke<string>("get_default_skill_dir");
}

export async function saveAgents(agents: Agent[], dirPath: string) {
  return invoke<void>("save_agents", { agents, dirPath });
}

export async function loadAgents(dirPath: string) {
  return invoke<Agent[]>("load_agents", { dirPath });
}

export function getLocalSkillMdTemplate() {
  return skillMdTemplate;
}

export function buildLocalSkillPayload(skill: Skill, body?: string) {
  return buildSkillMd(skill, body);
}
