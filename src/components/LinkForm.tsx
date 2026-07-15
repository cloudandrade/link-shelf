"use client";

import { FormEvent, useState } from "react";
import type { GroupItem, LinkItem } from "@/lib/types";

type LinkFormProps = {
  initial?: LinkItem | null;
  groups: GroupItem[];
  lockedGroupId?: string | null;
  showGroupSelect?: boolean;
  onSubmit: (data: {
    title: string;
    url: string;
    description: string;
    groupId: string | null;
  }) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
};

export function LinkForm({
  initial,
  groups,
  lockedGroupId,
  showGroupSelect = true,
  onSubmit,
  onCancel,
  submitLabel,
}: LinkFormProps) {
  const resolvedGroup =
    initial?.groupId ??
    (lockedGroupId !== undefined ? lockedGroupId : null) ??
    null;

  const [title, setTitle] = useState(initial?.title ?? "");
  const [url, setUrl] = useState(initial?.url ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [groupId, setGroupId] = useState(resolvedGroup ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const nextGroupId =
      lockedGroupId !== undefined ? lockedGroupId : groupId ? groupId : null;

    try {
      await onSubmit({
        title: title.trim(),
        url: url.trim(),
        description: description.trim(),
        groupId: nextGroupId,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="sheet-form" onSubmit={handleSubmit}>
      <label>
        Título
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Meu portfólio"
          required
          maxLength={120}
          disabled={loading}
        />
      </label>
      <label>
        URL
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
          required
          disabled={loading}
        />
      </label>
      {showGroupSelect && lockedGroupId === undefined ? (
        <label>
          Pasta
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            disabled={loading}
          >
            <option value="">Sem grupo</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        Descrição <span className="optional">(opcional)</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Um resumo curto"
          maxLength={280}
          rows={3}
          disabled={loading}
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="sheet-form__actions">
        {onCancel ? (
          <button
            type="button"
            className="btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancelar
          </button>
        ) : null}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading
            ? "Salvando…"
            : (submitLabel ??
              (initial ? "Salvar alterações" : "Adicionar link"))}
        </button>
      </div>
    </form>
  );
}
