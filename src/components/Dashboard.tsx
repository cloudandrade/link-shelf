"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CreateMenu } from "@/components/CreateMenu";
import { EmailGate } from "@/components/EmailGate";
import { FolderForm } from "@/components/FolderForm";
import { GroupGrid, type FolderTarget } from "@/components/GroupGrid";
import { IconBack, IconLogout } from "@/components/icons";
import { LinkForm } from "@/components/LinkForm";
import { LinkList } from "@/components/LinkList";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import {
  clearSessionEmail,
  getSessionEmail,
  setSessionEmail,
} from "@/lib/session";
import type { GroupItem, LinkItem } from "@/lib/types";

type View =
  | { type: "root" }
  | { type: "group"; groupId: string }
  | { type: "ungrouped" };

type ModalState =
  | { type: "closed" }
  | { type: "create-link" }
  | { type: "edit-link"; link: LinkItem }
  | { type: "create-folder" }
  | { type: "rename-folder"; group: GroupItem };

async function readError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return data.error || "Algo deu errado.";
  } catch {
    return "Algo deu errado.";
  }
}

export function Dashboard() {
  const toast = useToast();
  const [email, setEmail] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [view, setView] = useState<View>({ type: "root" });
  const [modal, setModal] = useState<ModalState>({ type: "closed" });

  const loadData = useCallback(async (userEmail: string) => {
    setLoadingData(true);
    try {
      const [linksRes, groupsRes] = await Promise.all([
        fetch(`/api/links?email=${encodeURIComponent(userEmail)}`),
        fetch(`/api/groups?email=${encodeURIComponent(userEmail)}`),
      ]);
      if (!linksRes.ok) throw new Error(await readError(linksRes));
      if (!groupsRes.ok) throw new Error(await readError(groupsRes));

      const linksData = await linksRes.json();
      const groupsData = await groupsRes.json();
      setLinks(linksData.links);
      setGroups(groupsData.groups);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Falha ao carregar dados.",
      );
    } finally {
      setLoadingData(false);
    }
  }, [toast]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const stored = getSessionEmail();
      if (!stored) {
        if (!cancelled) setBooting(false);
        return;
      }

      try {
        const res = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: stored }),
        });
        if (!res.ok) throw new Error(await readError(res));
        if (cancelled) return;
        setEmail(stored);
        await loadData(stored);
      } catch (err) {
        clearSessionEmail();
        if (!cancelled) {
          toast.error(
            err instanceof Error
              ? err.message
              : "Sessão inválida. Informe o e-mail novamente.",
          );
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- boot once
  }, []);

  const activeGroup = useMemo(() => {
    if (view.type !== "group") return null;
    return groups.find((group) => group.id === view.groupId) ?? null;
  }, [groups, view]);

  const currentView = useMemo<View>(() => {
    if (view.type === "group" && !activeGroup) return { type: "root" };
    return view;
  }, [activeGroup, view]);

  const hasGroups = groups.length > 0;
  const ungroupedLinks = useMemo(
    () => links.filter((link) => link.groupId === null),
    [links],
  );

  const visibleLinks = useMemo(() => {
    if (currentView.type === "group") {
      return links.filter((link) => link.groupId === currentView.groupId);
    }
    if (currentView.type === "ungrouped") {
      return ungroupedLinks;
    }
    if (!hasGroups) return ungroupedLinks;
    return [];
  }, [currentView, hasGroups, links, ungroupedLinks]);

  const showFolderBrowser = hasGroups && currentView.type === "root";
  const showFlatLinks = !hasGroups && currentView.type === "root";
  const showFolderContents =
    currentView.type === "group" || currentView.type === "ungrouped";

  const lockedGroupId =
    currentView.type === "group"
      ? currentView.groupId
      : currentView.type === "ungrouped" || showFlatLinks
        ? null
        : undefined;

  const closeModal = () => setModal({ type: "closed" });

  async function handleSession(nextEmail: string) {
    const res = await fetch("/api/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: nextEmail }),
    });
    if (!res.ok) throw new Error(await readError(res));

    setSessionEmail(nextEmail);
    setEmail(nextEmail);
    setView({ type: "root" });
    await loadData(nextEmail);
    toast.success("Bem-vindo à sua prateleira");
  }

  async function handleSaveLink(data: {
    title: string;
    url: string;
    description: string;
    groupId: string | null;
  }) {
    if (!email) return;

    if (modal.type === "edit-link") {
      const res = await fetch(`/api/links/${modal.link.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, ...data }),
      });
      if (!res.ok) throw new Error(await readError(res));
      const payload = await res.json();
      setLinks((prev) =>
        prev.map((link) => (link.id === modal.link.id ? payload.link : link)),
      );
      toast.success("Link atualizado");
      closeModal();
      return;
    }

    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, ...data }),
    });
    if (!res.ok) throw new Error(await readError(res));
    const payload = await res.json();
    setLinks((prev) => [...prev, payload.link]);
    toast.success("Link adicionado");
    closeModal();
  }

  async function handleDeleteLink(link: LinkItem) {
    if (!email) return;
    const confirmed = window.confirm(`Excluir "${link.title}"?`);
    if (!confirmed) return;

    const res = await fetch(
      `/api/links/${link.id}?email=${encodeURIComponent(email)}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      toast.error(await readError(res));
      return;
    }
    setLinks((prev) => prev.filter((item) => item.id !== link.id));
    if (modal.type === "edit-link" && modal.link.id === link.id) {
      closeModal();
    }
    toast.success("Link excluído");
  }

  async function handleCreateFolder(name: string) {
    if (!email) return;
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name }),
    });
    if (!res.ok) throw new Error(await readError(res));
    const payload = await res.json();
    setGroups((prev) => [...prev, payload.group]);
    toast.success("Pasta criada");
    closeModal();
  }

  async function handleRenameFolder(name: string) {
    if (!email || modal.type !== "rename-folder") return;
    const group = modal.group;
    const res = await fetch(`/api/groups/${group.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name }),
    });
    if (!res.ok) throw new Error(await readError(res));
    const payload = await res.json();
    setGroups((prev) =>
      prev.map((item) => (item.id === group.id ? payload.group : item)),
    );
    toast.success("Pasta renomeada");
    closeModal();
  }

  async function handleDeleteGroup(group: GroupItem) {
    if (!email) return;

    const count = links.filter((link) => link.groupId === group.id).length;
    const message =
      count > 0
        ? `Excluir a pasta "${group.name}" e seus ${count} link${count === 1 ? "" : "s"}?`
        : `Excluir a pasta "${group.name}"?`;

    if (!window.confirm(message)) return;

    const res = await fetch(
      `/api/groups/${group.id}?email=${encodeURIComponent(email)}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      toast.error(await readError(res));
      return;
    }

    setGroups((prev) => prev.filter((item) => item.id !== group.id));
    setLinks((prev) => prev.filter((link) => link.groupId !== group.id));
    if (currentView.type === "group" && currentView.groupId === group.id) {
      setView({ type: "root" });
    }
    toast.success("Pasta excluída");
  }

  function handleOpenFolder(target: FolderTarget) {
    closeModal();
    if (target.type === "group") {
      setView({ type: "group", groupId: target.group.id });
      return;
    }
    setView({ type: "ungrouped" });
  }

  function handleLogout() {
    clearSessionEmail();
    setEmail(null);
    setLinks([]);
    setGroups([]);
    setView({ type: "root" });
    closeModal();
    toast.info("Sessão encerrada neste aparelho");
  }

  if (booting) {
    return (
      <div className="boot">
        <p className="brand brand--sm">LinkShelf</p>
        <p className="boot__hint">Preparando sua prateleira…</p>
      </div>
    );
  }

  if (!email) {
    return <EmailGate onSubmit={handleSession} />;
  }

  const folderTitle =
    currentView.type === "group"
      ? (activeGroup?.name ?? "Pasta")
      : currentView.type === "ungrouped"
        ? "Sem grupo"
        : null;

  const editingLink = modal.type === "edit-link" ? modal.link : null;
  const linkModalOpen =
    modal.type === "create-link" || modal.type === "edit-link";
  const folderModalOpen =
    modal.type === "create-folder" || modal.type === "rename-folder";

  return (
    <main className="shelf">
      <header className="shelf__top">
        <div className="shelf__identity">
          <p className="brand brand--sm">LinkShelf</p>
          <p className="shelf__email">{email}</p>
        </div>

        <div className="shelf__actions">
          <CreateMenu
            onCreateLink={() => setModal({ type: "create-link" })}
            onCreateFolder={() => setModal({ type: "create-folder" })}
          />
          <button
            type="button"
            className="icon-btn"
            onClick={handleLogout}
            aria-label="Trocar e-mail"
            data-tooltip="Trocar e-mail"
          >
            <IconLogout />
          </button>
        </div>
      </header>

      {showFolderBrowser || showFlatLinks ? (
        <section className="shelf-section">
          <div className="shelf-section__head">
            <div>
              <h1>Suas pastas</h1>
              <p>
                {hasGroups
                  ? "Abra uma pasta para ver os links."
                  : "Organize em pastas ou guarde links soltos."}
              </p>
            </div>
            {hasGroups ? (
              <span className="chip">{groups.length}</span>
            ) : null}
          </div>

          {loadingData ? (
            <div className="empty-card">
              <p>Carregando…</p>
            </div>
          ) : (
            <GroupGrid
              groups={groups}
              links={links}
              onOpen={handleOpenFolder}
              onRename={(group) =>
                setModal({ type: "rename-folder", group })
              }
              onDelete={handleDeleteGroup}
            />
          )}
        </section>
      ) : null}

      {showFlatLinks ? (
        <section className="shelf-section">
          <div className="shelf-section__head">
            <div>
              <h1>Links</h1>
              <p>Sem pastas ainda — tudo aparece aqui.</p>
            </div>
            <span className="chip">{visibleLinks.length}</span>
          </div>
          {loadingData ? (
            <div className="empty-card">
              <p>Carregando…</p>
            </div>
          ) : (
            <LinkList
              links={visibleLinks}
              emptyMessage="Nenhum link ainda. Toque em Criar para adicionar."
              onEdit={(link) => setModal({ type: "edit-link", link })}
              onDelete={handleDeleteLink}
            />
          )}
        </section>
      ) : null}

      {showFolderContents ? (
        <section className="shelf-section">
          <div className="folder-banner">
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                closeModal();
                setView({ type: "root" });
              }}
              aria-label="Voltar para pastas"
              data-tooltip="Voltar"
            >
              <IconBack />
            </button>
            <div className="folder-banner__copy">
              <p className="folder-banner__label">Pasta</p>
              <h1>{folderTitle}</h1>
            </div>
            <span className="chip">{visibleLinks.length}</span>
          </div>

          <LinkList
            links={visibleLinks}
            onEdit={(link) => setModal({ type: "edit-link", link })}
            onDelete={handleDeleteLink}
          />
        </section>
      ) : null}

      <Modal
        open={linkModalOpen}
        title={editingLink ? "Editar link" : "Novo link"}
        description={
          editingLink
            ? "Atualize os detalhes deste link."
            : "Adicione um URL à sua prateleira."
        }
        onClose={closeModal}
      >
        <LinkForm
          key={editingLink?.id ?? `create-${lockedGroupId ?? "root"}`}
          initial={editingLink}
          groups={groups}
          lockedGroupId={
            editingLink ? undefined : lockedGroupId
          }
          showGroupSelect={
            editingLink
              ? true
              : lockedGroupId === undefined && hasGroups
          }
          onSubmit={handleSaveLink}
          onCancel={closeModal}
        />
      </Modal>

      <Modal
        open={folderModalOpen}
        title={
          modal.type === "rename-folder" ? "Renomear pasta" : "Nova pasta"
        }
        description="Pastas escondem os links até você abri-las."
        onClose={closeModal}
      >
        <FolderForm
          key={
            modal.type === "rename-folder"
              ? modal.group.id
              : "create-folder"
          }
          initialName={
            modal.type === "rename-folder" ? modal.group.name : ""
          }
          submitLabel={
            modal.type === "rename-folder" ? "Salvar nome" : "Criar pasta"
          }
          onSubmit={
            modal.type === "rename-folder"
              ? handleRenameFolder
              : handleCreateFolder
          }
          onCancel={closeModal}
        />
      </Modal>
    </main>
  );
}
