"use client";

import { FormEvent, useState } from "react";

type FolderFormProps = {
  initialName?: string;
  onSubmit: (name: string) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
};

export function FolderForm({
  initialName = "",
  onSubmit,
  onCancel,
  submitLabel = "Criar pasta",
}: FolderFormProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Informe um nome.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await onSubmit(trimmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="sheet-form" onSubmit={handleSubmit}>
      <label>
        Nome da pasta
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Trabalho, Estudos…"
          maxLength={80}
          disabled={loading}
          required
        />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="sheet-form__actions">
        <button
          type="button"
          className="btn-ghost"
          onClick={onCancel}
          disabled={loading}
        >
          Cancelar
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Salvando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
