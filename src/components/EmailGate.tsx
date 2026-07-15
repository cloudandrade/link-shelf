"use client";

import { FormEvent, useState } from "react";
import { isValidEmail } from "@/lib/session";

type EmailGateProps = {
  onSubmit: (email: string) => Promise<void>;
};

export function EmailGate({ onSubmit }: EmailGateProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Digite um e-mail válido.");
      return;
    }

    setLoading(true);
    try {
      await onSubmit(email.trim().toLowerCase());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível continuar.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="gate">
      <div className="gate__glow gate__glow--one" aria-hidden />
      <div className="gate__glow gate__glow--two" aria-hidden />
      <div className="gate__grain" aria-hidden />

      <div className="gate__panel">
        <p className="brand">LinkShelf</p>
        <h1>Uma prateleira escura para os seus links</h1>
        <p className="gate__lead">
          Entre com o e-mail uma vez. Ele fica neste aparelho e seus links
          acompanham você em qualquer dispositivo.
        </p>

        <form className="sheet-form" onSubmit={handleSubmit}>
          <label htmlFor="email">
            E-mail
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="voce@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Abrindo…" : "Abrir prateleira"}
          </button>
        </form>
      </div>
    </section>
  );
}
