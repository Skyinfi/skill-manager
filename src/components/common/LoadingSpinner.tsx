export function LoadingSpinner({ text }: { text?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span className="loading-spinner" />
      {text ? <span>{text}</span> : null}
    </div>
  );
}
