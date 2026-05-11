type Props = {
  icon?: string;
  title: string;
  description?: string;
};

export function EmptyState({ icon, title, description }: Props) {
  return (
    <div className="empty-state">
      {icon ? <span className="empty-state-icon">{icon}</span> : null}
      <p className="hero-text">{title}</p>
      {description ? <p className="muted">{description}</p> : null}
    </div>
  );
}
