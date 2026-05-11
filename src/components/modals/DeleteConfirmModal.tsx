import { Button } from "../common/Button";
import { Modal } from "../common/Modal";
import type { Agent } from "../../types";

export function DeleteConfirmModal({
  open,
  agent,
  skillCount,
  onClose,
  onConfirm,
}: {
  open: boolean;
  agent: Agent | null;
  skillCount: number;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open || !agent) return null;
  return (
    <Modal title="删除 Agent" open={open} onClose={onClose}>
      <p className="hero-text">
        确认删除 <strong>{agent.name}</strong>？
      </p>
      <p className="hero-text" style={{ marginTop: 8 }}>
        删除后会同时移除它关联的 {skillCount} 个技能，此操作不可恢复。
      </p>
      <div className="detail-actions" style={{ marginTop: 20 }}>
        <Button variant="primary" onClick={onConfirm}>确认删除</Button>
        <Button variant="ghost" onClick={onClose}>取消</Button>
      </div>
    </Modal>
  );
}
