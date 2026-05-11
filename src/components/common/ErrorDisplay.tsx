type Props = {
  message: string;
  onDismiss?: () => void;
};

export function ErrorDisplay({ message, onDismiss }: Props) {
  return (
    <div className="error-banner">
      <span>{message}</span>
      {onDismiss ? <button onClick={onDismiss}>关闭</button> : null}
    </div>
  );
}
