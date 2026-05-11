import { Badge } from "../common/Badge";
import type { Skill } from "../../types";
import { categoryLabel, statusLabel } from "../../store";

type SkillCardProps = {
  skill: Skill;
  active: boolean;
  onSelect: (skillId: string) => void;
};

export function SkillCard({ skill, active, onSelect }: SkillCardProps) {
  const displayPath = skill.filePath?.split(/[\\/]/).slice(-3).join("/") ?? "";
  const primaryTags = skill.tags.slice(0, 3);

  return (
    <button className={`skill-card ${active ? "active" : ""}`} onClick={() => onSelect(skill.id)}>
      <div className="skill-row-main">
        <div className="skill-row-title">
          <strong>{skill.name}</strong>
          <span>{skill.description || "暂无描述"}</span>
        </div>
        <div className="skill-row-meta">
          <Badge tone={skill.status}>{statusLabel[skill.status]}</Badge>
          <span className="category-pill">{categoryLabel[skill.category]}</span>
        </div>
      </div>
      {primaryTags.length > 0 || displayPath ? (
        <div className="skill-row-sub">
          {primaryTags.map((tag) => <span className="tag" key={tag}>#{tag}</span>)}
          {displayPath ? <code>{displayPath}</code> : null}
        </div>
      ) : null}
    </button>
  );
}
