import { useMemo } from "react";
import { useSkillStoreApi } from "../store";
import type { Skill, SkillCategory } from "../types";

export function useFilteredSkills() {
  const skills = useSkillStoreApi((state) => state.skills);
  const selectedAgentId = useSkillStoreApi((state) => state.selectedAgentId);
  const searchQuery = useSkillStoreApi((state) => state.searchQuery);
  const activeCategory = useSkillStoreApi((state) => state.activeCategory);

  const visibleSkills = useMemo(
    () =>
      skills.filter(
        (skill) =>
          skill.agentId === selectedAgentId &&
          (activeCategory === "all" || skill.category === activeCategory) &&
          [skill.name, skill.description, ...skill.tags]
            .join(" ")
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
      ),
    [activeCategory, searchQuery, selectedAgentId, skills]
  );

  return visibleSkills;
}

export function useSelectedSkill(visibleSkills: Skill[]) {
  const selectedSkillId = useSkillStoreApi((state) => state.selectedSkillId);

  return useMemo(
    () =>
      visibleSkills.find((skill) => skill.id === selectedSkillId) ??
      visibleSkills[0] ??
      null,
    [selectedSkillId, visibleSkills]
  );
}

export function useCategoryOptions(): Array<"all" | SkillCategory> {
  return ["all", "retrieval", "file", "api", "data", "code", "other"];
}
