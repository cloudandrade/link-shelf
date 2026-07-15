"use client";

import { IconEdit, IconTrash } from "@/components/icons";
import { IconMenu } from "@/components/IconMenu";
import type { GroupItem, LinkItem } from "@/lib/types";

export type FolderTarget =
  | { type: "group"; group: GroupItem }
  | { type: "ungrouped" };

type GroupGridProps = {
  groups: GroupItem[];
  links: LinkItem[];
  onOpen: (target: FolderTarget) => void;
  onRename: (group: GroupItem) => void;
  onDelete: (group: GroupItem) => void;
};

function countLinks(links: LinkItem[], groupId: string | null) {
  return links.filter((link) => link.groupId === groupId).length;
}

export function GroupGrid({
  groups,
  links,
  onOpen,
  onRename,
  onDelete,
}: GroupGridProps) {
  const ungroupedCount = countLinks(links, null);
  const showUngroupedFolder = groups.length > 0 && ungroupedCount > 0;

  if (groups.length === 0 && ungroupedCount === 0) {
    return (
      <div className="empty-card">
        <p>
          Sua prateleira está vazia. Use <strong>Criar</strong> para adicionar um
          link ou uma pasta.
        </p>
      </div>
    );
  }

  return (
    <div className="folder-grid">
      {groups.map((group, index) => {
        const count = countLinks(links, group.id);
        return (
          <article
            key={group.id}
            className="folder-tile"
            style={{ animationDelay: `${index * 40}ms` }}
          >
            <button
              type="button"
              className="folder-tile__open"
              onClick={() => onOpen({ type: "group", group })}
            >
              <span className="folder-tile__glyph" aria-hidden>
                <span className="folder-tile__tab" />
                <span className="folder-tile__body" />
              </span>
              <span className="folder-tile__meta">
                <span className="folder-tile__name">{group.name}</span>
                <span className="folder-tile__count">
                  {count} link{count === 1 ? "" : "s"}
                </span>
              </span>
            </button>

            <div className="folder-tile__menu">
              <IconMenu
                label="Ações da pasta"
                items={[
                  {
                    id: "rename",
                    label: "Renomear",
                    icon: <IconEdit />,
                    onSelect: () => onRename(group),
                  },
                  {
                    id: "delete",
                    label: "Excluir",
                    icon: <IconTrash />,
                    tone: "danger",
                    onSelect: () => onDelete(group),
                  },
                ]}
              />
            </div>
          </article>
        );
      })}

      {showUngroupedFolder ? (
        <article
          className="folder-tile folder-tile--loose"
          style={{ animationDelay: `${groups.length * 40}ms` }}
        >
          <button
            type="button"
            className="folder-tile__open"
            onClick={() => onOpen({ type: "ungrouped" })}
          >
            <span className="folder-tile__glyph" aria-hidden>
              <span className="folder-tile__tab" />
              <span className="folder-tile__body" />
            </span>
            <span className="folder-tile__meta">
              <span className="folder-tile__name">Sem grupo</span>
              <span className="folder-tile__count">
                {ungroupedCount} link{ungroupedCount === 1 ? "" : "s"}
              </span>
            </span>
          </button>
        </article>
      ) : null}
    </div>
  );
}
