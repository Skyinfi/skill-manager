import type { AgentColor, SkillCategory } from "../types";

export const categoryLabel: Record<SkillCategory, string> = { retrieval: "检索", file: "文件", api: "接口", data: "数据", code: "代码", other: "其他" };
export const statusLabel = { active: "启用", draft: "草稿", disabled: "停用" } as const;
export const agentStatusLabel = { active: "启用", draft: "草稿" } as const;
export const agentColorLabel: Record<AgentColor, string> = { purple: "紫", teal: "青", amber: "琥珀", coral: "珊瑚", blue: "蓝" };
