import { format, formatDistanceToNow, parseISO } from "date-fns";

export function formatDate(iso: string | null): string {
  if (!iso) return "";
  return format(parseISO(iso), "MMMM d, yyyy");
}

export function formatRelative(iso: string | null): string {
  if (!iso) return "";
  return formatDistanceToNow(parseISO(iso), { addSuffix: true });
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
