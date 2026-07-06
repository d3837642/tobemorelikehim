interface LoginFormProps {
  adminPath: string;
  nextPath: string;
  error?: string | null;
}

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "Invalid credentials",
  config: "Admin login is not configured",
  rate: "Too many attempts. Please wait and try again.",
};

export function LoginForm({ adminPath, nextPath, error }: LoginFormProps) {
  const message = error ? (ERROR_MESSAGES[error] ?? "Login failed") : null;

  return (
    <form
      action={`/api/${adminPath}/login`}
      method="POST"
      className="mx-auto max-w-sm space-y-6"
    >
      <input type="hidden" name="next" value={nextPath} />

      {message ? (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {message}
        </p>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="username" className="block text-sm font-medium text-foreground/90">
          Username
        </label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          required
          maxLength={100}
          className="w-full rounded-2xl border border-border bg-surface-solid/90 px-4 py-3 text-foreground shadow-sm placeholder:text-muted focus:border-accent/50 focus:outline-none focus:ring-4 focus:ring-accent/15"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium text-foreground/90">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          className="w-full rounded-2xl border border-border bg-surface-solid/90 px-4 py-3 text-foreground shadow-sm placeholder:text-muted focus:border-accent/50 focus:outline-none focus:ring-4 focus:ring-accent/15"
        />
      </div>

      <button
        type="submit"
        className="btn-glow inline-flex w-full items-center justify-center rounded-full px-4 py-2.5 text-sm font-medium text-accent-foreground"
      >
        Sign in
      </button>
    </form>
  );
}
