type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  block?: boolean;
};

export function Button({ variant = "secondary", block, className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${variant}-button ${block ? "block" : ""} ${className}`.trim()} {...props} />;
}
