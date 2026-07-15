function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function parseEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = normalizeEmail(value);
  return isValidEmail(email) ? email : null;
}

export function ensureUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/** null = sem grupo; undefined = campo ausente/inválido */
export function parseOptionalGroupId(value: unknown): string | null | undefined {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || null;
}

export function toClientGroup(group: {
  id: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}) {
  return {
    id: group.id,
    name: group.name,
    order: group.order,
    createdAt: group.createdAt,
    updatedAt: group.updatedAt,
  };
}

export function toClientLink(link: {
  id: string;
  groupId: string | null;
  title: string;
  url: string;
  description: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}) {
  return {
    id: link.id,
    groupId: link.groupId ?? null,
    title: link.title,
    url: link.url,
    description: link.description,
    order: link.order,
    createdAt: link.createdAt,
    updatedAt: link.updatedAt,
  };
}

export function isGroupNotFound(error: unknown): boolean {
  return error instanceof Error && error.message === "GROUP_NOT_FOUND";
}
