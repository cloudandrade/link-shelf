import { NextResponse } from "next/server";
import { parseEmail, toClientGroup } from "@/lib/api";
import { getStore, isValidEntityId } from "@/lib/storage";
import type { GroupUpdates } from "@/lib/storage/types";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!isValidEntityId(id)) {
      return NextResponse.json({ error: "Grupo inválido." }, { status: 400 });
    }

    const body = await request.json();
    const email = parseEmail(body.email);

    if (!email) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    const updates: GroupUpdates = {};

    if (typeof body.name === "string") {
      const name = body.name.trim();
      if (!name) {
        return NextResponse.json(
          { error: "Nome do grupo não pode ser vazio." },
          { status: 400 },
        );
      }
      if (name.length > 80) {
        return NextResponse.json(
          { error: "Nome do grupo deve ter no máximo 80 caracteres." },
          { status: 400 },
        );
      }
      updates.name = name;
    }

    if (typeof body.order === "number") {
      updates.order = body.order;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Nenhuma alteração informada." },
        { status: 400 },
      );
    }

    const group = await getStore().updateGroup(id, email, updates);

    if (!group) {
      return NextResponse.json(
        { error: "Grupo não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json({ group: toClientGroup(group) });
  } catch (error) {
    console.error("PUT /api/groups/[id]", error);
    return NextResponse.json(
      { error: "Não foi possível atualizar o grupo." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;

    if (!isValidEntityId(id)) {
      return NextResponse.json({ error: "Grupo inválido." }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const email = parseEmail(searchParams.get("email"));

    if (!email) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    const deleted = await getStore().deleteGroup(id, email);

    if (!deleted) {
      return NextResponse.json(
        { error: "Grupo não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/groups/[id]", error);
    return NextResponse.json(
      { error: "Não foi possível excluir o grupo." },
      { status: 500 },
    );
  }
}
