import { useEffect, useState } from "react";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";
import type { Agent, AgentColor, AgentStatus } from "../../types";
import { agentStatusLabel } from "../../store";

type AgentForm = {
  name: string;
  description: string;
  icon: string;
  color: AgentColor;
  status: AgentStatus;
};

type AgentFormErrors = Partial<Record<keyof AgentForm, string>>;

const colors: AgentColor[] = ["purple", "teal", "amber", "coral", "blue"];
const statuses: AgentStatus[] = ["active", "draft"];
const colorLabel: Record<AgentColor, string> = { purple: "紫", teal: "青", amber: "琥珀", coral: "珊瑚", blue: "蓝" };

export function createDefaultAgentForm(): AgentForm {
  return { name: "", description: "", icon: "AG", color: "purple", status: "draft" };
}

export function agentToForm(agent: Agent): AgentForm {
  return { name: agent.name, description: agent.description, icon: agent.icon, color: agent.color, status: agent.status };
}

function validateAgentForm(form: AgentForm): AgentFormErrors {
  const errors: AgentFormErrors = {};
  if (!form.name.trim()) errors.name = "名称不能为空";
  if (form.name.trim().length < 2) errors.name = errors.name ?? "名称至少 2 个字符";
  if (!form.description.trim()) errors.description = "描述不能为空";
  if (!/^[A-Z0-9]{2,3}$/.test(form.icon.trim().toUpperCase())) errors.icon = "图标建议使用 2-3 位大写字母或数字";
  return errors;
}

export function AgentEditorModal({
  open,
  title,
  initial,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  initial: AgentForm;
  onClose: () => void;
  onSubmit: (value: AgentForm) => void;
}) {
  const [form, setForm] = useState(initial);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial);
      setSubmitted(false);
    }
  }, [initial, open]);

  if (!open) return null;

  const errors = validateAgentForm(form);

  return (
    <Modal title={title} open={open} onClose={onClose}>
      <div className="form-grid">
        <label>
          <span>名称</span>
          <input value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} />
          {submitted && errors.name ? <p className="error-text">{errors.name}</p> : null}
        </label>
        <label>
          <span>描述</span>
          <textarea value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} />
          {submitted && errors.description ? <p className="error-text">{errors.description}</p> : null}
        </label>
        <label>
          <span>图标</span>
          <input maxLength={3} value={form.icon} onChange={(e) => setForm((current) => ({ ...current, icon: e.target.value.toUpperCase() }))} />
          {submitted && errors.icon ? <p className="error-text">{errors.icon}</p> : null}
        </label>
        <label>
          <span>颜色</span>
          <select value={form.color} onChange={(e) => setForm((current) => ({ ...current, color: e.target.value as AgentColor }))}>
            {colors.map((color) => <option key={color} value={color}>{colorLabel[color]}</option>)}
          </select>
        </label>
        <label>
          <span>状态</span>
          <select value={form.status} onChange={(e) => setForm((current) => ({ ...current, status: e.target.value as AgentStatus }))}>
            {statuses.map((status) => <option key={status} value={status}>{agentStatusLabel[status]}</option>)}
          </select>
        </label>
      </div>
      <div className="detail-actions" style={{ marginTop: 20 }}>
        <Button
          variant="primary"
          onClick={() => {
            setSubmitted(true);
            const nextErrors = validateAgentForm(form);
            if (Object.keys(nextErrors).length > 0) return;
            onSubmit(form);
          }}
        >
          保存
        </Button>
        <Button variant="ghost" onClick={onClose}>取消</Button>
      </div>
    </Modal>
  );
}
