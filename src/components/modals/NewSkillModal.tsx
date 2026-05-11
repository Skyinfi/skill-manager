import { useEffect, useMemo, useState } from "react";
import { Button } from "../common/Button";
import { Modal } from "../common/Modal";
import { ParamEditor } from "../common/ParamEditor";
import { useSkillStoreApi } from "../../store";
import { buildSkillPayload, getSkillMdTemplate, saveSkill } from "../../lib/tauri";
import { normalizeTags, normalizeParamValue, validateSkillForm } from "../../lib/skillParam";
import type { ParamDraft, FormError } from "../../lib/skillParam";
import type { Skill, SkillCategory, SkillFormValue, SkillStatus } from "../../types";

type Props = {
  open: boolean;
  onClose: () => void;
};

const categories: SkillCategory[] = ["retrieval", "file", "api", "data", "code", "other"];
const statuses: SkillStatus[] = ["active", "draft", "disabled"];

function createDefaultForm(agentId: string): SkillFormValue {
  return { agentId, name: "", description: "", category: "retrieval", status: "draft", tags: "", callCount: 0, avgLatencyMs: 0, params: [] };
}

function getErrorText(error?: string) {
  return error ? <span className="error-text">{error}</span> : null;
}

export function NewSkillModal({ open, onClose }: Props) {
  const selectedAgentId = useSkillStoreApi((state) => state.selectedAgentId);
  const agents = useSkillStoreApi((state) => state.agents);
  const upsertSkill = useSkillStoreApi((state) => state.upsertSkill);
  const skillDirPath = useSkillStoreApi((state) => state.skillDirPath);
  const [form, setForm] = useState<SkillFormValue>(createDefaultForm(selectedAgentId ?? agents[0]?.id ?? ""));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [template, setTemplate] = useState<string>("");
  const [preview, setPreview] = useState<string>("");
  const [showValidation, setShowValidation] = useState(false);
  const agentId = useMemo(() => selectedAgentId ?? agents[0]?.id ?? "", [agents, selectedAgentId]);
  const formParams = useMemo(() => form.params as ParamDraft[], [form.params]);
  const validation = useMemo(() => validateSkillForm(form, formParams), [form, formParams]);
  const hasValidationErrors = Boolean(validation.agentId || validation.name || validation.description || validation.tags || (validation.params ?? []).some(Boolean));

  useEffect(() => {
    void getSkillMdTemplate().then(setTemplate).catch(() => setTemplate(""));
  }, []);

  useEffect(() => {
    if (open) {
      setForm(createDefaultForm(agentId));
      setShowValidation(false);
      setError(null);
      setPreview("");
    }
  }, [agentId, open]);

  const handleSave = async () => {
    setShowValidation(true);
    const nextErrors: FormError = validateSkillForm(form, formParams);
    if (nextErrors.agentId || nextErrors.name || nextErrors.description || nextErrors.tags || (nextErrors.params ?? []).some(Boolean)) {
      setError("请先修正表单中的错误，再继续保存");
      return;
    }

    const now = new Date().toISOString();
    const skill: Skill = {
      id: crypto.randomUUID(),
      agentId: form.agentId,
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      status: form.status,
      tags: normalizeTags(form.tags),
      params: form.params.map((param) => ({
        ...param,
        value: normalizeParamValue(param.type, String(param.value)),
        options: param.type === "select" ? param.options : undefined,
      })),
      filePath: undefined,
      callCount: form.callCount,
      avgLatencyMs: form.avgLatencyMs,
      createdAt: now,
      updatedAt: now,
    };

    setSaving(true);
    setError(null);
    try {
      if (!skillDirPath) throw new Error("未选择技能目录，无法保存到磁盘");
      await saveSkill({ skill, dirPath: skillDirPath });
      upsertSkill(skill);
      const payload = await buildSkillPayload(skill);
      setPreview(payload);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="新增技能" open={open} onClose={onClose}>
      <div className="form-grid">
        {error ? <p className="error-text">{error}</p> : null}
        <label>
          <span>所属 Agent</span>
          <select value={form.agentId} onChange={(e) => setForm((current) => ({ ...current, agentId: e.target.value }))}>
            {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
          </select>
          {showValidation ? getErrorText(validation.agentId) : null}
        </label>
        <label>
          <span>名称</span>
          <input value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} placeholder="例如 Web Research" />
          {showValidation ? getErrorText(validation.name) : null}
        </label>
        <label>
          <span>描述</span>
          <textarea value={form.description} onChange={(e) => setForm((current) => ({ ...current, description: e.target.value }))} placeholder="技能的作用说明" />
          {showValidation ? getErrorText(validation.description) : null}
        </label>
        <label>
          <span>分类</span>
          <select value={form.category} onChange={(e) => setForm((current) => ({ ...current, category: e.target.value as SkillCategory }))}>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        </label>
        <label>
          <span>状态</span>
          <select value={form.status} onChange={(e) => setForm((current) => ({ ...current, status: e.target.value as SkillStatus }))}>{statuses.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        </label>
        <label>
          <span>标签（逗号分隔）</span>
          <input value={form.tags} onChange={(e) => setForm((current) => ({ ...current, tags: e.target.value }))} />
          {showValidation ? getErrorText(validation.tags) : null}
        </label>
        <label>
          <span>调用次数</span>
          <input type="number" value={form.callCount} onChange={(e) => setForm((current) => ({ ...current, callCount: Number(e.target.value) || 0 }))} />
        </label>
        <label>
          <span>平均延迟 ms</span>
          <input type="number" value={form.avgLatencyMs} onChange={(e) => setForm((current) => ({ ...current, avgLatencyMs: Number(e.target.value) || 0 }))} />
        </label>
        <ParamEditor params={formParams} onChange={(next) => setForm((current) => ({ ...current, params: next }))} />
        {showValidation && hasValidationErrors ? <p className="error-text">参数配置存在错误，请检查 key、label、类型和值。</p> : null}
      </div>
      <div className="detail-actions" style={{ marginTop: 20 }}>
        <Button variant="primary" onClick={handleSave} disabled={saving || !form.name.trim()}>{saving ? "保存中..." : "保存草稿"}</Button>
        <Button variant="ghost" onClick={onClose}>取消</Button>
      </div>
      {template ? (
        <details style={{ marginTop: 16 }}>
          <summary>SKILL.md 兼容模板</summary>
          <pre style={{ whiteSpace: "pre-wrap" }}>{template}</pre>
        </details>
      ) : null}
      {preview ? (
        <details style={{ marginTop: 16 }}>
          <summary>SKILL.md 预览</summary>
          <pre style={{ whiteSpace: "pre-wrap" }}>{preview}</pre>
        </details>
      ) : null}
    </Modal>
  );
}
