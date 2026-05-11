import { SkillCard } from "./SkillCard";
import { EmptyState } from "../common/EmptyState";
import type { Skill } from "../../types";

type Props = {
  skills: Skill[];
  selectedSkillId: string | null;
  onSelectSkill: (skillId: string) => void;
};

export function SkillGrid({ skills, selectedSkillId, onSelectSkill }: Props) {
  return (
    <section className="card skill-grid">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Skills</p>
          <h2>技能列表</h2>
        </div>
        <span className="muted">{skills.length} 个结果</span>
      </div>

      {skills.length === 0 ? (
        <EmptyState
          icon="📋"
          title="当前筛选条件下没有匹配的技能。"
          description="尝试切换 Agent、修改搜索词或调整分类筛选。"
        />
      ) : (
        <div className="skill-list">
          {skills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} active={skill.id === selectedSkillId} onSelect={onSelectSkill} />
          ))}
        </div>
      )}
    </section>
  );
}
