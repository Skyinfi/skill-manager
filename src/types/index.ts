export type SkillStatus = "active" | "draft" | "disabled";
export type SkillCategory = "retrieval" | "file" | "api" | "data" | "code" | "other";
export type AgentStatus = "active" | "draft";
export type AgentColor = "purple" | "teal" | "amber" | "coral" | "blue";

export interface SkillParam {
  key: string;
  label: string;
  type: "string" | "number" | "boolean" | "select";
  value: string | number | boolean;
  options?: string[];
  description?: string;
  required: boolean;
}

export interface Skill {
  id: string;
  agentId: string;
  name: string;
  description: string;
  category: SkillCategory;
  status: SkillStatus;
  tags: string[];
  params: SkillParam[];
  filePath?: string;
  callCount: number;
  avgLatencyMs: number;
  createdAt: string;
  updatedAt: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: AgentColor;
  status: AgentStatus;
  skillIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SkillStoreSnapshot {
  agents: Agent[];
  skills: Skill[];
  selectedAgentId: string | null;
  selectedSkillId: string | null;
  searchQuery: string;
  activeCategory: SkillCategory | "all";
  isNewSkillOpen: boolean;
  isEditSkillOpen: boolean;
  loading: boolean;
  error: string | null;
  skillDirPath: string;
  parseErrors?: string[];
}

export type SkillFrontmatter = {
  id: string;
  agentId: string;
  name: string;
  description: string;
  category: string;
  status: string;
  tags: string[];
  params: SkillParam[];
  filePath?: string;
  callCount: number;
  avgLatencyMs: number;
  createdAt: string;
  updatedAt: string;
};

export interface LoadSkillsArgs {
  dirPath: string;
}

export interface SaveSkillArgs {
  skill: Skill;
  dirPath: string;
}

export interface RunSkillArgs {
  skillId: string;
  input: Record<string, unknown>;
  skillDirPath?: string;
}

export interface ImportSkillArgs {
  sourcePath: string;
  dirPath: string;
  agentId: string;
}

export interface RunSkillResult {
  success: boolean;
  output: string;
  error: string | null;
  latencyMs: number;
  skillName: string;
  fileFound: boolean;
}

export interface SkillMdPreview {
  template: string;
  payload: string;
}

export type SkillFormValue = {
  agentId: string;
  name: string;
  description: string;
  category: SkillCategory;
  status: SkillStatus;
  tags: string;
  callCount: number;
  avgLatencyMs: number;
  params: SkillParam[];
};
