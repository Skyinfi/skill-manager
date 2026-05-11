import { Button } from "./common/Button";

type HeroPanelProps = {
  agentName: string;
  statusLine: React.ReactNode;
  onChooseDirectory: () => void;
  onNewSkill: () => void;
  onTestRun: () => void;
};

export function HeroPanel({ agentName, statusLine, onChooseDirectory, onNewSkill, onTestRun }: HeroPanelProps) {
  return (
    <section className="card hero">
      <div>
        <p className="eyebrow">Workspace</p>
        <h2>{agentName}</h2>
        <p className="hero-text" style={{ marginTop: 10 }}>{statusLine}</p>
      </div>
      <div className="hero-actions">
        <Button variant="secondary" onClick={onChooseDirectory}>选择目录</Button>
        <Button variant="secondary" onClick={onNewSkill}>新增技能</Button>
        <Button variant="primary" onClick={onTestRun}>测试运行</Button>
      </div>
    </section>
  );
}
