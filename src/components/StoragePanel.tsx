import { Button } from "./common/Button";

type StoragePanelProps = {
  onSaveToDisk: () => void;
  disabled: boolean;
};

export function StoragePanel({ onSaveToDisk, disabled }: StoragePanelProps) {
  return (
    <section className="card panel">
      <div className="panel-header compact">
        <div>
          <p className="eyebrow">Storage</p>
          <h2>磁盘同步</h2>
        </div>
        <Button variant="ghost" onClick={onSaveToDisk} disabled={disabled}>
          保存到磁盘
        </Button>
      </div>
    </section>
  );
}
