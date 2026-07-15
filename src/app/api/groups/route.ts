import { NextResponse } from "next/server";
import { parseEmail, toClientGroup } from "@/lib/api";
import { getStore } from "@/lib/storage";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = parseEmail(searchParams.get("email"));

    if (!email) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    const groups = await getStore().listGroups(email);

    return NextResponse.json({ groups: groups.map(toClientGroup) });
  } catch (error) {
    console.error("GET /api/groups", error);
    return NextResponse.json(
      { error: "Não foi possível listar os grupos." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = parseEmail(body.email);
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!email) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    if (!name) {
      return NextResponse.json(
        { error: "Nome do grupo é obrigatório." },
        { status: 400 },
      );
    }

    if (name.length > 80) {
      return NextResponse.json(
        { error: "Nome do grupo deve ter no máximo 80 caracteres." },
        { status: 400 },
      );
    }

    const group = await getStore().createGroup({
      userEmail: email,
      name,
    });

    return NextResponse.json({ group: toClientGroup(group) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/groups", error);
    return NextResponse.json(
      { error: "Não foi possível criar o grupo." },
      { status: 500 },
    );
  }
}
