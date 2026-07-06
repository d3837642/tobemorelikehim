import { cn } from "@/lib/utils";

const variants = {
  primary: "btn-glow text-accent-foreground hover:brightness-105 disabled:opacity-50",
  secondary:
    "border border-border bg-surface-solid/80 text-foreground hover:border-accent/35 hover:bg-heaven/20 disabled:opacity-50",
  danger:
    "border border-danger/30 bg-danger/10 text-danger hover:bg-danger/15 disabled:opacity-50",
} as const;

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5 py-3 text-base",
} as const;

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
