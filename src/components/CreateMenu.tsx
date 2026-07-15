"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconFolder, IconLink, IconPlus } from "@/components/icons";

type CreateMenuProps = {
  onCreateLink: () => void;
  onCreateFolder: () => void;
};

export function CreateMenu({ onCreateLink, onCreateFolder }: CreateMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="create-menu" ref={rootRef}>
      <button
        type="button"
        className="create-menu__trigger"
        aria-label="Criar"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        data-tooltip="Criar"
        onClick={() => setOpen((prev) => !prev)}
      >
        <IconPlus />
        <span>Criar</span>
      </button>

      {open ? (
        <div className="create-menu__panel" role="menu" id={menuId}>
          <button
            type="button"
            role="menuitem"
            className="create-menu__item"
            onClick={() => {
              setOpen(false);
              onCreateLink();
            }}
          >
            <span className="create-menu__glyph" aria-hidden>
              <IconLink />
            </span>
            <span>
              <strong>Novo link</strong>
              <small>Adicionar URL à prateleira</small>
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="create-menu__item"
            onClick={() => {
              setOpen(false);
              onCreateFolder();
            }}
          >
            <span className="create-menu__glyph" aria-hidden>
              <IconFolder />
            </span>
            <span>
              <strong>Nova pasta</strong>
              <small>Organizar links em grupo</small>
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
