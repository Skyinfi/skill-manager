import { Badge } from "../common/Badge";
import type { Skill } from "../../types";
import { categoryLabel, statusLabel } from "../../store";

type SkillCardProps = {
  skill: Skill;
  active: boolean;
  onSelect: (skillId: string) => void;
};

export function SkillCard({ skill, active, onSelect }: SkillCardProps) {
  return (
    <button className={`skill-card ${active ? "active" : ""}`} onClick={() => onSelect(skill.id)}>
      <div className="skill-card-top">
        <Badge tone={skill.status}>{statusLabel[skill.status]}</Badge>
        <span className="category-pill">{categoryLabel[skill.category]}</span>
      </div>
      <h3>{skill.name}</h3>
      <p>{skill.description}</p>
      <div className="tag-row">
        {skill.tags.map((tag) => (
          <span className="tag" key={tag}>
            #{tag}
          </span>
        ))}
      </div>
    </button>
  );
}
