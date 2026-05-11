import { useState } from "react";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";
import { Modal } from "../common/Modal";
import { EmptyState } from "../common/EmptyState";
import type { Skill } from "../../types";
import { categoryLabel, statusLabel } from "../../store";

type Props = {
  skill: Skill | null;
  onTestRun: () => void;
  onEdit: () => void;
  onToggleStatus: () => void;
  onDelete: (skillId: string) => void;
};

function formatDate(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value || "-";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function DeleteSkillConfirmModal({
  open,
  skill,
  onClose,
  onConfirm,
}: {
  open: boolean;
  skill: Skill | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open || !skill) return null;
  return (
    <Modal title="删除技能" open={open} onClose={onClose}>
      <p className="hero-text">
        确认删除技能 <strong>{skill.name}</strong>？
      </p>
      <p className="hero-text" style={{ marginTop: 8 }}>
        此操作不可恢复，磁盘上的 SKILL.md 文件也将被删除。
      </p>
      <div className="detail-actions" style={{ marginTop: 20 }}>
        <Button variant="primary" onClick={onConfirm}>确认删除</Button>
        <Button variant="ghost" onClick={onClose}>取消</Button>
      </div>
    </Modal>
  );
}

export function SkillDetail({ skill, onTestRun, onEdit, onToggleStatus, onDelete }: Props) {
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);

  if (!skill) {
    return (
      <aside className="card detail-panel">
        <EmptyState title="未选择技能" description="当前筛选下没有可显示的技能。请尝试切换 Agent 或调整筛选条件。" />
      </aside>
    );
  }

  return (
    <aside className="card detail-panel">
      <div className="detail-header">
        <p className="eyebrow">Detail</p>
        <h3>{skill.name}</h3>
        <p>{skill.description}</p>
      </div>

      <dl className="detail-stats">
        <div>
          <dt>状态</dt>
          <dd>
            <Badge tone={skill.status}>{statusLabel[skill.status]}</Badge>
          </dd>
        </div>
        <div>
          <dt>分类</dt>
          <dd>{categoryLabel[skill.category]}</dd>
        </div>
        <div>
          <dt>调用次数</dt>
          <dd>{skill.callCount}</dd>
        </div>
        <div>
          <dt>平均延迟</dt>
          <dd>{skill.avgLatencyMs} ms</dd>
        </div>
      </dl>

      {skill.params.length > 0 ? (
        <div className="detail-params">
          <p className="eyebrow">Params</p>
          <div className="param-list">
            {skill.params.map((param) => (
              <div className="param-item" key={param.key}>
                <strong>{param.label}</strong>
                <span className="muted">{param.key}</span>
                <span>{param.type}</span>
                <span className="muted">{String(param.value)}</span>
                {param.required ? <Badge tone="active">必填</Badge> : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {skill.filePath ? (
        <div className="detail-filepath">
          <p className="eyebrow">File Path</p>
          <code className="filepath-code">{skill.filePath}</code>
        </div>
      ) : null}

      <div className="detail-tags">
        <div>
          <p className="eyebrow">Tags</p>
          <div className="tag-row" style={{ marginTop: 10 }}>
            {skill.tags.map((tag) => (
              <span className="tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div>
          <p className="eyebrow">Updated</p>
          <strong>{formatDate(skill.updatedAt)}</strong>
        </div>
      </div>

      <div className="detail-actions">
        <Button variant="primary" block onClick={onTestRun}>
          测试运行
        </Button>
        <Button variant="secondary" block onClick={onEdit}>
          编辑技能
        </Button>
        <Button variant="ghost" block onClick={onToggleStatus}>
          切换启用状态
        </Button>
        <Button variant="ghost" block onClick={() => setDeleteTarget(skill)}>
          删除技能
        </Button>
      </div>

      <DeleteSkillConfirmModal
        open={deleteTarget !== null}
        skill={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDelete(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </aside>
  );
}
