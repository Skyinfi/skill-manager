import { useMemo, useState } from "react";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";
import { AgentEditorModal, createDefaultAgentForm, agentToForm } from "../modals/AgentEditorModal";
import { DeleteConfirmModal } from "../modals/DeleteConfirmModal";
import type { Agent, Skill } from "../../types";
import { agentStatusLabel } from "../../store";

type AgentSidebarProps = {
  agents: Agent[];
  selectedAgentId: string;
  onSelectAgent: (agentId: string) => void;
  skills: Skill[];
  onImport: () => void;
  onCreateAgent: (agent: Omit<Agent, "id" | "createdAt" | "updatedAt" | "skillIds"> & { skillIds?: string[] }) => void;
  onUpdateAgent: (agent: Agent) => void;
  onDeleteAgent: (agentId: string) => void;
  onToggleAgentStatus: (agentId: string) => void;
  onMoveAgent: (agentId: string, direction: "up" | "down") => void;
};

export function AgentSidebar({ agents, selectedAgentId, onSelectAgent, skills, onImport, onCreateAgent, onUpdateAgent, onDeleteAgent, onToggleAgentStatus, onMoveAgent }: AgentSidebarProps) {
  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId) ?? agents[0] ?? null;
  const selectedSkills = skills.filter((skill) => skill.agentId === selectedAgentId);
  const [mode, setMode] = useState<"create" | "edit" | null>(null);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Agent | null>(null);

  const initialForm = useMemo(() => editingAgent ? agentToForm(editingAgent) : createDefaultAgentForm(), [editingAgent]);

  return (
    <aside className="sidebar">
      <section className="card panel">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div>
            <p className="eyebrow">SkillHub</p>
            <h1>Skill Manager</h1>
          </div>
        </div>
        <p className="hero-text" style={{ marginTop: 14 }}>统一管理 Agent、Skill 和本地 SKILL.md 文件。</p>
      </section>

      <section className="card panel">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">Agents</p>
            <h2>智能体列表</h2>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="ghost" onClick={onImport}>导入</Button>
            <Button variant="ghost" onClick={() => { setEditingAgent(null); setMode("create"); }}>新建</Button>
          </div>
        </div>

        {agents.length === 0 ? (
          <div className="empty-state">
            <p className="hero-text">当前没有 Agent，请先新建一个。</p>
            <Button variant="primary" onClick={() => setMode("create")}>新建 Agent</Button>
          </div>
        ) : (
          <div className="agent-list">
            {agents.map((agent, index) => (
              <button key={agent.id} className={`agent-item ${agent.id === selectedAgentId ? "active" : ""}`} onClick={() => onSelectAgent(agent.id)}>
                <div className={`agent-icon ${agent.color}`}>{agent.icon}</div>
                <div className="agent-copy">
                  <strong>{agent.name}</strong>
                  <span>{agent.description}</span>
                </div>
                <Badge tone={agent.status === "active" ? "active" : "neutral"}>{agentStatusLabel[agent.status]}</Badge>
                <div style={{ display: "flex", gap: 6, marginLeft: "auto", flexWrap: "wrap" }}>
                  <button className="ghost-button" onClick={(e) => { e.stopPropagation(); setEditingAgent(agent); setMode("edit"); }}>编辑</button>
                  <button className="ghost-button" onClick={(e) => { e.stopPropagation(); onToggleAgentStatus(agent.id); }}>{agent.status === "active" ? "停用" : "启用"}</button>
                  <button className="ghost-button" onClick={(e) => { e.stopPropagation(); onMoveAgent(agent.id, "up"); }} disabled={index === 0}>上移</button>
                  <button className="ghost-button" onClick={(e) => { e.stopPropagation(); onMoveAgent(agent.id, "down"); }} disabled={index === agents.length - 1}>下移</button>
                  <button className="ghost-button" onClick={(e) => { e.stopPropagation(); setDeleteTarget(agent); }} disabled={agents.length <= 1}>删除</button>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="card panel">
        <div className="panel-header compact">
          <div>
            <p className="eyebrow">Overview</p>
            <h2>当前状态</h2>
          </div>
          <Badge tone={selectedAgent?.status === "active" ? "active" : "neutral"}>{selectedAgent ? agentStatusLabel[selectedAgent.status] : "-"}</Badge>
        </div>
        {selectedAgent ? (
          <div className="metrics">
            <div><span className="metric-label">技能总数</span><strong>{selectedSkills.length}</strong></div>
            <div><span className="metric-label">启用中</span><strong>{selectedSkills.filter((skill) => skill.status === "active").length}</strong></div>
            <div><span className="metric-label">草稿</span><strong>{selectedSkills.filter((skill) => skill.status === "draft").length}</strong></div>
            <div><span className="metric-label">停用</span><strong>{selectedSkills.filter((skill) => skill.status === "disabled").length}</strong></div>
          </div>
        ) : (
          <div className="empty-state"><p className="hero-text">暂无 Agent 数据。</p></div>
        )}
      </section>

      <AgentEditorModal
        open={mode !== null}
        title={mode === "create" ? "新建 Agent" : "编辑 Agent"}
        initial={initialForm}
        onClose={() => setMode(null)}
        onSubmit={(value) => {
          if (mode === "create") {
            onCreateAgent({ name: value.name.trim(), description: value.description.trim(), icon: value.icon.trim() || "AG", color: value.color, status: value.status });
          } else if (editingAgent) {
            onUpdateAgent({ ...editingAgent, name: value.name.trim(), description: value.description.trim(), icon: value.icon.trim() || "AG", color: value.color, status: value.status });
          }
          setMode(null);
          setEditingAgent(null);
        }}
      />

      <DeleteConfirmModal
        open={deleteTarget !== null}
        agent={deleteTarget}
        skillCount={deleteTarget ? skills.filter((skill) => skill.agentId === deleteTarget.id).length : 0}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteAgent(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </aside>
  );
}
