import { NextResponse } from "next/server";
import {
  ensureUrl,
  isGroupNotFound,
  parseEmail,
  parseOptionalGroupId,
  toClientLink,
} from "@/lib/api";
import { getStore, isValidEntityId } from "@/lib/storage";
import type { LinkUpdates } from "@/lib/storage/types";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!isValidEntityId(id)) {
      return NextResponse.json({ error: "Link inválido." }, { status: 400 });
    }

    const body = await request.json();
    const email = parseEmail(body.email);

    if (!email) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    const updates: LinkUpdates = {};

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) {
        return NextResponse.json(
          { error: "Título não pode ser vazio." },
          { status: 400 },
        );
      }
      updates.title = title;
    }

    if (typeof body.url === "string") {
      const url = ensureUrl(body.url);
      try {
        new URL(url);
      } catch {
        return NextResponse.json({ error: "URL inválida." }, { status: 400 });
      }
      updates.url = url;
    }

    if (typeof body.description === "string") {
      updates.description = body.description.trim();
    }

    if (typeof body.order === "number") {
      updates.order = body.order;
    }

    if ("groupId" in body) {
      const groupId = parseOptionalGroupId(body.groupId);
      if (groupId === undefined) {
        return NextResponse.json(
          { error: "Grupo inválido." },
          { status: 400 },
        );
      }
      updates.groupId = groupId;
    }

    const link = await getStore().updateLink(id, email, updates);

    if (!link) {
      return NextResponse.json(
        { error: "Link não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json({ link: toClientLink(link) });
  } catch (error) {
    if (isGroupNotFound(error)) {
      return NextResponse.json(
        { error: "Grupo não encontrado." },
        { status: 400 },
      );
    }
    console.error("PUT /api/links/[id]", error);
    return NextResponse.json(
      { error: "Não foi possível atualizar o link." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!isValidEntityId(id)) {
      return NextResponse.json({ error: "Link inválido." }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const email = parseEmail(searchParams.get("email"));

    if (!email) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    const deleted = await getStore().deleteLink(id, email);

    if (!deleted) {
      return NextResponse.json(
        { error: "Link não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/links/[id]", error);
    return NextResponse.json(
      { error: "Não foi possível excluir o link." },
      { status: 500 },
    );
  }
}
