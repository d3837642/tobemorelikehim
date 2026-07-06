export function AdminLogoutButton({ adminPath }: { adminPath: string }) {
  return (
    <form action={`/api/${adminPath}/logout`} method="POST">
      <button
        type="submit"
        className="inline-flex items-center justify-center rounded-full border border-border bg-surface-solid/80 px-4 py-2.5 text-sm font-medium text-foreground transition hover:border-accent/35 hover:bg-heaven/20"
      >
        Sign out
      </button>
    </form>
  );
}
