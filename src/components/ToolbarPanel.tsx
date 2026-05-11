import { Input } from "./common/Input";
import type { SkillCategory } from "../types";
import { categoryLabel } from "../store";

type ToolbarPanelProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeCategory: SkillCategory | "all";
  categoryOptions: Array<"all" | SkillCategory>;
  onCategoryChange: (category: SkillCategory | "all") => void;
};

export function ToolbarPanel({ searchQuery, onSearchChange, activeCategory, categoryOptions, onCategoryChange }: ToolbarPanelProps) {
  return (
    <section className="card toolbar">
      <div className="search-box">
        <span>⌕</span>
        <Input value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="搜索技能名称、描述或标签" />
      </div>
      <div className="filters">
        {categoryOptions.map((category) => (
          <button key={category} className={`filter-chip ${activeCategory === category ? "selected" : ""}`} onClick={() => onCategoryChange(category)}>
            {category === "all" ? "全部" : categoryLabel[category as keyof typeof categoryLabel]}
          </button>
        ))}
      </div>
    </section>
  );
}
