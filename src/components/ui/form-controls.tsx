import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-2xl border border-border bg-surface-solid/90 px-4 py-3 text-foreground shadow-sm placeholder:text-muted focus:border-accent/50 focus:outline-none focus:ring-4 focus:ring-accent/15",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-2xl border border-border bg-surface-solid/90 px-4 py-3 text-foreground shadow-sm placeholder:text-muted focus:border-accent/50 focus:outline-none focus:ring-4 focus:ring-accent/15",
        className,
      )}
      {...props}
    />
  );
}

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-sm font-medium text-foreground/90", className)}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-2xl border border-border bg-surface-solid/90 px-4 py-3 text-foreground shadow-sm focus:border-accent/50 focus:outline-none focus:ring-4 focus:ring-accent/15",
        className,
      )}
      {...props}
    />
  );
}

export function Badge({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "success" | "warning";
}) {
  const tones = {
    default: "bg-heaven/30 text-muted border-border",
    success: "bg-success/10 text-success border-success/20",
    warning: "bg-accent-soft/50 text-accent-foreground border-accent/20",
  };

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
