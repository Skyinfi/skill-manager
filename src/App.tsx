import { useEffect, useState } from "react";
import { AgentSidebar } from "./components/AgentSidebar";
import { SkillGrid } from "./components/SkillGrid";
import { SkillDetail } from "./components/SkillDetail";
import { NewSkillModal } from "./components/modals/NewSkillModal";
import { EditSkillModal } from "./components/modals/EditSkillModal";
import { HeroPanel } from "./components/HeroPanel";
import { ToolbarPanel } from "./components/ToolbarPanel";
import { StoragePanel } from "./components/StoragePanel";
import { useSkillStoreApi } from "./store";
import { useFilteredSkills, useSelectedSkill, useCategoryOptions } from "./hooks/useSkills";
import { runSkill as runSkillCommand, getDefaultSkillDir, importSkillFile } from "./lib/tauri";
import "./App.css";

function App() {
  const agents = useSkillStoreApi((state) => state.agents);
  const selectedAgentId = useSkillStoreApi((state) => state.selectedAgentId);
  const isNewSkillOpen = useSkillStoreApi((state) => state.isNewSkillOpen);
  const isEditSkillOpen = useSkillStoreApi((state) => state.isEditSkillOpen);
  const loading = useSkillStoreApi((state) => state.loading);
  const error = useSkillStoreApi((state) => state.error);
  const skillDirPath = useSkillStoreApi((state) => state.skillDirPath);
  const searchQuery = useSkillStoreApi((state) => state.searchQuery);
  const activeCategory = useSkillStoreApi((state) => state.activeCategory);
  const skills = useSkillStoreApi((state) => state.skills);
  const setSelectedAgentId = useSkillStoreApi((state) => state.setSelectedAgentId);
  const setSelectedSkillId = useSkillStoreApi((state) => state.setSelectedSkillId);
  const setSearchQuery = useSkillStoreApi((state) => state.setSearchQuery);
  const setActiveCategory = useSkillStoreApi((state) => state.setActiveCategory);
  const openNewSkill = useSkillStoreApi((state) => state.openNewSkill);
  const closeNewSkill = useSkillStoreApi((state) => state.closeNewSkill);
  const closeEditSkill = useSkillStoreApi((state) => state.closeEditSkill);
  const toggleSkillStatus = useSkillStoreApi((state) => state.toggleSkillStatus);
  const saveSkillToDisk = useSkillStoreApi((state) => state.saveSkillToDisk);
  const deleteSkillFromDisk = useSkillStoreApi((state) => state.deleteSkillFromDisk);
  const setError = useSkillStoreApi((state) => state.setError);
  const setLoading = useSkillStoreApi((state) => state.setLoading);
  const loadFromDisk = useSkillStoreApi((state) => state.loadFromDisk);
  const setSkillDirPath = useSkillStoreApi((state) => state.setSkillDirPath);
  const createAgent = useSkillStoreApi((state) => state.createAgent);
  const updateAgent = useSkillStoreApi((state) => state.updateAgent);
  const deleteAgent = useSkillStoreApi((state) => state.deleteAgent);
  const toggleAgentStatus = useSkillStoreApi((state) => state.toggleAgentStatus);
  const reorderAgent = useSkillStoreApi((state) => state.reorderAgent);
  const openEditSkill = useSkillStoreApi((state) => state.openEditSkill);

  const categoryOptions = useCategoryOptions();
  const visibleSkills = useFilteredSkills();
  const selectedSkill = useSelectedSkill(visibleSkills);
  const selectedAgent = agents.find((agent) => agent.id === selectedAgentId) ?? agents[0];

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const defaultDir = await getDefaultSkillDir();
        if (cancelled) return;
        if (!skillDirPath) {
          setSkillDirPath(defaultDir);
          await loadFromDisk({ dirPath: defaultDir });
        } else {
          await loadFromDisk();
        }
      } catch {
        if (!cancelled) await loadFromDisk();
      }
    }
    void init();
    return () => { cancelled = true; };
  }, []);

  const [runResult, setRunResult] = useState<string | null>(null);
  const [dismissedError, setDismissedError] = useState(false);

  const handleTestRun = async () => {
    if (!selectedSkill) return;
    try {
      setLoading(true);
      setDismissedError(false);
      const result = await runSkillCommand({ skillId: selectedSkill.id, input: { name: selectedSkill.name }, skillDirPath: skillDirPath || undefined });
      setRunResult(result.success ? `${result.skillName} — ${result.fileFound ? "文件已找到" : "文件未找到"}（${result.latencyMs}ms）\n${result.output}` : null);
      setError(result.success ? null : result.error ?? "测试运行失败");
    } catch (err) {
      setError(err instanceof Error ? err.message : "测试运行失败");
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!selectedAgentId) { setError("请先选择一个 Agent"); return; }
    if (!skillDirPath) { setError("请先选择技能目录"); return; }
    try {
      setLoading(true);
      setDismissedError(false);
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({
        multiple: true,
        filters: [{ name: "Markdown Skill", extensions: ["md"] }],
      });
      const paths = Array.isArray(selected) ? selected : selected ? [selected] : [];
      if (paths.length === 0) return;
      for (const sourcePath of paths) {
        await importSkillFile({ sourcePath, dirPath: skillDirPath, agentId: selectedAgentId });
      }
      await loadFromDisk({ dirPath: skillDirPath });
      setError(null);
      setRunResult(`已导入 ${paths.length} 个 SKILL 文件`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "导入失败");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToDisk = async () => {
    if (!selectedSkill || !skillDirPath) { setError("请先选择技能目录"); return; }
    await saveSkillToDisk({ skill: selectedSkill, dirPath: skillDirPath });
  };

  const handleDeleteSkill = async (skillId: string) => {
    await deleteSkillFromDisk(skillId);
  };

  const chooseDirectory = async () => {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const folder = await open({ directory: true, multiple: false });
      if (typeof folder === "string") {
        setSkillDirPath(folder);
        await loadFromDisk({ dirPath: folder });
      }
    } catch (pluginErr) {
      try {
        const folder = await (window as unknown as { __TAURI__?: { dialog?: { open?: (opts: Record<string, unknown>) => Promise<unknown> } } }).__TAURI__?.dialog?.open?.({ directory: true, multiple: false });
        if (typeof folder === "string") {
          setSkillDirPath(folder);
          await loadFromDisk({ dirPath: folder });
        }
      } catch (fallbackErr) {
        const reason = pluginErr instanceof Error ? pluginErr.message : String(pluginErr);
        setError(`无法打开目录选择器：${reason}。请检查 Tauri 插件是否已安装，或尝试手动输入路径。`);
      }
    }
  };

  const showError = error && !dismissedError;
  const heroStatusLine = loading
    ? <><span className="loading-spinner" /> 正在执行 Tauri 命令...</>
    : runResult
      ? runResult
      : skillDirPath
        ? `当前目录：${skillDirPath}`
        : "请选择技能目录以加载真实 SKILL.md。";

  return (
    <main className="shell">
      <AgentSidebar
        agents={agents}
        selectedAgentId={selectedAgentId ?? ""}
        onSelectAgent={(agentId) => {
          setSelectedAgentId(agentId);
          const nextSkill = skills.find((skill) => skill.agentId === agentId) ?? null;
          setSelectedSkillId(nextSkill?.id ?? null);
        }}
        skills={skills}
        onImport={handleImport}
        onCreateAgent={createAgent}
        onUpdateAgent={updateAgent}
        onDeleteAgent={deleteAgent}
        onToggleAgentStatus={toggleAgentStatus}
        onMoveAgent={reorderAgent}
      />

      <section className="workspace">
        {showError && (
          <div className="error-banner">
            <span>{error}</span>
            <button onClick={() => setDismissedError(true)}>关闭</button>
          </div>
        )}

        <HeroPanel
          agentName={selectedAgent?.name ?? "SkillHub"}
          statusLine={heroStatusLine}
          onChooseDirectory={chooseDirectory}
          onNewSkill={openNewSkill}
          onTestRun={handleTestRun}
        />

        <ToolbarPanel
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeCategory={activeCategory}
          categoryOptions={categoryOptions}
          onCategoryChange={setActiveCategory}
        />

        <section className="content-grid">
          <SkillGrid skills={visibleSkills} selectedSkillId={selectedSkill?.id ?? null} onSelectSkill={setSelectedSkillId} />
          <SkillDetail skill={selectedSkill} onTestRun={handleTestRun} onEdit={openEditSkill} onToggleStatus={() => selectedSkill && toggleSkillStatus(selectedSkill.id)} onDelete={handleDeleteSkill} />
        </section>

        <StoragePanel onSaveToDisk={handleSaveToDisk} disabled={!selectedSkill || !skillDirPath} />
      </section>

      <NewSkillModal open={isNewSkillOpen} onClose={closeNewSkill} />
      <EditSkillModal open={isEditSkillOpen} onClose={closeEditSkill} />
    </main>
  );
}

export default App;
