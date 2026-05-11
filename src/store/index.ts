import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Agent, LoadSkillsArgs, RunSkillArgs, RunSkillResult, SaveSkillArgs, Skill, SkillCategory, SkillStoreSnapshot } from "../types";
import { deleteSkillFile, loadSkills, runSkill as runSkillCommand, saveSkill, saveAgents as saveAgentsCommand } from "../lib/tauri";

const emptyDate = new Date(0).toISOString();

const seedAgents: Agent[] = [
  { id: "agent-1", name: "Research Copilot", description: "擅长检索、摘要与资料整理", icon: "RC", color: "purple", status: "active", skillIds: ["skill-1", "skill-2", "skill-3"], createdAt: emptyDate, updatedAt: emptyDate },
  { id: "agent-2", name: "Ops Assistant", description: "面向自动化任务与系统操作", icon: "OA", color: "teal", status: "active", skillIds: ["skill-4", "skill-5"], createdAt: emptyDate, updatedAt: emptyDate },
  { id: "agent-3", name: "Builder", description: "负责代码生成与交付流程", icon: "BD", color: "amber", status: "draft", skillIds: ["skill-6", "skill-7"], createdAt: emptyDate, updatedAt: emptyDate },
];

const seedSkills: Skill[] = [
  { id: "skill-1", agentId: "agent-1", name: "Web Research", description: "抓取网页、提炼关键信息并输出可直接引用的结论。", category: "retrieval", status: "active", tags: ["search", "summary", "sources"], params: [], callCount: 128, avgLatencyMs: 840, createdAt: emptyDate, updatedAt: "2026-05-08T09:32:00.000Z" },
  { id: "skill-2", agentId: "agent-1", name: "Document Synthesizer", description: "合并多份文档，生成结构清晰的会议纪要或设计摘要。", category: "file", status: "draft", tags: ["markdown", "notes"], params: [], callCount: 34, avgLatencyMs: 1130, createdAt: emptyDate, updatedAt: "2026-05-10T12:08:00.000Z" },
  { id: "skill-3", agentId: "agent-1", name: "Insight Tracker", description: "从历史资料中追踪变化并归纳行动建议。", category: "data", status: "disabled", tags: ["trends", "alerts"], params: [], callCount: 7, avgLatencyMs: 1560, createdAt: emptyDate, updatedAt: "2026-05-02T15:20:00.000Z" },
  { id: "skill-4", agentId: "agent-2", name: "Shell Runner", description: "封装系统命令执行、结果检查与错误回传。", category: "code", status: "active", tags: ["automation", "cli"], params: [], callCount: 219, avgLatencyMs: 420, createdAt: emptyDate, updatedAt: "2026-05-11T06:12:00.000Z" },
  { id: "skill-5", agentId: "agent-2", name: "Config Auditor", description: "检查配置、依赖和部署前置条件是否完整。", category: "file", status: "active", tags: ["audit", "safety"], params: [], callCount: 61, avgLatencyMs: 620, createdAt: emptyDate, updatedAt: "2026-05-09T18:45:00.000Z" },
  { id: "skill-6", agentId: "agent-3", name: "API Sketcher", description: "根据需求快速生成接口草案与请求/响应结构。", category: "api", status: "draft", tags: ["openapi", "schema"], params: [], callCount: 18, avgLatencyMs: 980, createdAt: emptyDate, updatedAt: "2026-05-04T13:10:00.000Z" },
  { id: "skill-7", agentId: "agent-3", name: "Release Notes", description: "把提交历史整理成面向用户的版本说明。", category: "other", status: "disabled", tags: ["changelog", "delivery"], params: [], callCount: 12, avgLatencyMs: 510, createdAt: emptyDate, updatedAt: "2026-04-30T20:00:00.000Z" },
];

interface SkillStore extends SkillStoreSnapshot {
  setSelectedAgentId: (id: string) => void;
  setSelectedSkillId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setActiveCategory: (category: SkillCategory | "all") => void;
  openNewSkill: () => void;
  closeNewSkill: () => void;
  openEditSkill: () => void;
  closeEditSkill: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  hydrateFromTauri: (payload: Partial<SkillStoreSnapshot>) => void;
  syncSkill: (skill: Skill) => void;
  upsertSkill: (skill: Skill) => void;
  deleteSkill: (skillId: string) => void;
  deleteSkillFromDisk: (skillId: string) => Promise<void>;
  toggleSkillStatus: (skillId: string) => void;
  setSkillDirPath: (dirPath: string) => void;
  loadFromDisk: (args?: LoadSkillsArgs) => Promise<void>;
  saveSkillToDisk: (args: SaveSkillArgs) => Promise<void>;
  runSkill: (args: RunSkillArgs) => Promise<RunSkillResult>;
  createAgent: (agent: Omit<Agent, "id" | "createdAt" | "updatedAt" | "skillIds"> & { skillIds?: string[] }) => void;
  updateAgent: (agent: Agent) => void;
  deleteAgent: (agentId: string) => Promise<void>;
  toggleAgentStatus: (agentId: string) => void;
  reorderAgent: (agentId: string, direction: "up" | "down") => void;
  persistAgents: () => Promise<void>;
  syncFromDisk: () => Promise<void>;
}

function createAgentId() {
  return `agent-${Math.random().toString(36).slice(2, 10)}`;
}

let syncSeq = 0;

const useSkillStore = create<SkillStore>()(
  persist((set, get) => ({
    agents: [],
    skills: [],
    selectedAgentId: null,
    selectedSkillId: null,
    searchQuery: "",
    activeCategory: "all" as SkillCategory | "all",
    isNewSkillOpen: false,
    isEditSkillOpen: false,
    loading: false,
    error: null,
    skillDirPath: "",
    parseErrors: [],
    setSelectedAgentId: (id) => set({ selectedAgentId: id }),
    setSelectedSkillId: (id) => set({ selectedSkillId: id }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setActiveCategory: (activeCategory) => set({ activeCategory }),
    openNewSkill: () => set({ isNewSkillOpen: true }),
    closeNewSkill: () => set({ isNewSkillOpen: false }),
    openEditSkill: () => set({ isEditSkillOpen: true }),
    closeEditSkill: () => set({ isEditSkillOpen: false }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    hydrateFromTauri: (payload) => set((state) => ({ ...state, ...payload })),
    syncSkill: (skill) => set((state) => ({ skills: state.skills.some((item) => item.id === skill.id) ? state.skills.map((item) => (item.id === skill.id ? skill : item)) : [...state.skills, skill] })),
    upsertSkill: (skill) => set((state) => ({ skills: state.skills.some((item) => item.id === skill.id) ? state.skills.map((item) => (item.id === skill.id ? skill : item)) : [...state.skills, skill] })),
    deleteSkill: (skillId) => set((state) => ({ skills: state.skills.filter((skill) => skill.id !== skillId), selectedSkillId: state.selectedSkillId === skillId ? null : state.selectedSkillId })),
    deleteSkillFromDisk: async (skillId) => {
      const skill = get().skills.find((s) => s.id === skillId);
      if (skill?.filePath) {
        try {
          await deleteSkillFile(skill.filePath, skill.agentId, skill.id, get().skillDirPath);
        } catch {
          // state update proceeds even if disk deletion fails
        }
      }
      get().deleteSkill(skillId);
      void get().syncFromDisk();
    },
    toggleSkillStatus: (skillId) => set((state) => ({ skills: state.skills.map((skill) => skill.id !== skillId ? skill : { ...skill, status: skill.status === "active" ? "disabled" : "active", updatedAt: new Date().toISOString() }) })),
    setSkillDirPath: (skillDirPath) => set({ skillDirPath }),
    loadFromDisk: async (args) => {
      const dirPath = args?.dirPath ?? get().skillDirPath;
      if (!dirPath) return;
      const seq = ++syncSeq;
      try {
        set({ loading: true, error: null, skillDirPath: dirPath });
        const snapshot = await loadSkills({ dirPath });
        if (seq !== syncSeq) return;
        set((state) => ({ ...state, ...snapshot, loading: false, error: null, skillDirPath: dirPath }));
      } catch (error) {
        if (seq !== syncSeq) return;
        set({ loading: false, error: error instanceof Error ? error.message : "加载技能失败" });
      }
    },
    saveSkillToDisk: async ({ skill, dirPath }) => {
      try {
        const targetDir = dirPath || get().skillDirPath;
        if (!targetDir) throw new Error("未选择技能目录");
        set({ skillDirPath: targetDir });
        await saveSkill({ skill, dirPath: targetDir });
        void get().syncFromDisk();
      } catch (error) {
        set({ error: error instanceof Error ? error.message : "保存技能失败" });
        throw error;
      }
    },
    runSkill: async (args) => {
      const finalArgs = { ...args, skillDirPath: args.skillDirPath ?? get().skillDirPath ?? undefined };
      return runSkillCommand(finalArgs);
    },
    persistAgents: async () => {
      const { agents, skillDirPath } = get();
      if (!skillDirPath) return;
      try {
        await saveAgentsCommand(agents, skillDirPath);
      } catch {
        // best-effort persist
      }
    },
    createAgent: (agent) => {
      const now = new Date().toISOString();
      const newAgent: Agent = { id: createAgentId(), name: agent.name, description: agent.description, icon: agent.icon, color: agent.color, status: agent.status, skillIds: agent.skillIds ?? [], createdAt: now, updatedAt: now };
      set((state) => ({ agents: [...state.agents, newAgent], selectedAgentId: newAgent.id }));
      void get().persistAgents();
    },
    updateAgent: (agent) => {
      set((state) => ({ agents: state.agents.map((item) => (item.id === agent.id ? { ...agent, updatedAt: new Date().toISOString() } : item)) }));
      void get().persistAgents();
    },
    deleteAgent: async (agentId) => {
      const state = get();
      const agentSkills = state.skills.filter((skill) => skill.agentId === agentId);
      const remainingAgents = state.agents.filter((agent) => agent.id !== agentId);
      const remainingSkills = state.skills.filter((skill) => skill.agentId !== agentId);
      set({
        agents: remainingAgents,
        skills: remainingSkills,
        selectedAgentId: remainingAgents[0]?.id ?? null,
        selectedSkillId: remainingSkills[0]?.id ?? null,
      });

      const deletions = agentSkills
        .filter((skill) => skill.filePath)
        .map((skill) =>
          deleteSkillFile(skill.filePath!, skill.agentId, skill.id, state.skillDirPath)
            .then(() => ({ ok: true as const, name: skill.name }))
            .catch(() => ({ ok: false as const, name: skill.name }))
        );
      const results = await Promise.all(deletions);
      const failed = results.filter((r) => !r.ok);
      if (failed.length > 0) {
        set({ error: `${failed.length} 个技能文件删除失败：${failed.map((r) => r.name).join("、")}` });
      }

      void get().persistAgents();
      void get().syncFromDisk();
    },
    toggleAgentStatus: (agentId) => {
      set((state) => ({ agents: state.agents.map((agent) => agent.id !== agentId ? agent : { ...agent, status: agent.status === "active" ? "draft" : "active", updatedAt: new Date().toISOString() }) }));
      void get().persistAgents();
    },
    reorderAgent: (agentId, direction) => {
      set((state) => {
        const index = state.agents.findIndex((agent) => agent.id === agentId);
        if (index === -1) return state;
        const nextIndex = direction === "up" ? index - 1 : index + 1;
        if (nextIndex < 0 || nextIndex >= state.agents.length) return state;
        const agents = [...state.agents];
        const [current] = agents.splice(index, 1);
        agents.splice(nextIndex, 0, current);
        return { agents };
      });
      void get().persistAgents();
    },
    syncFromDisk: async () => {
      const { skillDirPath } = get();
      if (!skillDirPath) return;
      const seq = ++syncSeq;
      try {
        const snapshot = await loadSkills({ dirPath: skillDirPath });
        if (seq !== syncSeq) return;
        set((state) => ({
          ...state,
          ...snapshot,
          skillDirPath,
          loading: false,
          error: null,
        }));
      } catch {
        // best-effort sync
      }
    },
  }), { name: "skillhub-ui", partialize: (state) => ({ selectedAgentId: state.selectedAgentId, selectedSkillId: state.selectedSkillId, searchQuery: state.searchQuery, activeCategory: state.activeCategory, skillDirPath: state.skillDirPath }) }),
);

export const useSkillStoreApi = useSkillStore;
export { categoryLabel, statusLabel, agentStatusLabel, agentColorLabel } from "../lib/constants";
export const agentSeedData = seedAgents;
export const skillSeedData = { agents: seedAgents, skills: seedSkills };
