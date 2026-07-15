"use client";

import { IconEdit, IconExternal, IconTrash } from "@/components/icons";
import { IconMenu } from "@/components/IconMenu";
import type { LinkItem } from "@/lib/types";

type LinkListProps = {
  links: LinkItem[];
  emptyMessage?: string;
  onEdit: (link: LinkItem) => void;
  onDelete: (link: LinkItem) => void;
};

function faviconUrl(url: string) {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return null;
  }
}

export function LinkList({
  links,
  emptyMessage = "Nenhum link nesta pasta ainda.",
  onEdit,
  onDelete,
}: LinkListProps) {
  if (links.length === 0) {
    return (
      <div className="empty-card">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <ul className="link-list">
      {links.map((link, index) => {
        const favicon = faviconUrl(link.url);
        return (
          <li
            key={link.id}
            className="link-row"
            style={{ animationDelay: `${index * 35}ms` }}
          >
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-row__main"
            >
              <span className="link-row__favicon" aria-hidden>
                {favicon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={favicon} alt="" width={18} height={18} />
                ) : (
                  <span className="link-row__favicon-fallback" />
                )}
              </span>
              <span className="link-row__text">
                <span className="link-row__title">{link.title}</span>
                {link.description ? (
                  <span className="link-row__desc">{link.description}</span>
                ) : null}
                <span className="link-row__url">{link.url}</span>
              </span>
              <span className="link-row__open" aria-hidden>
                <IconExternal />
              </span>
            </a>

            <IconMenu
              label="Ações do link"
              items={[
                {
                  id: "edit",
                  label: "Editar",
                  icon: <IconEdit />,
                  onSelect: () => onEdit(link),
                },
                {
                  id: "delete",
                  label: "Excluir",
                  icon: <IconTrash />,
                  tone: "danger",
                  onSelect: () => onDelete(link),
                },
              ]}
            />
          </li>
        );
      })}
    </ul>
  );
}
