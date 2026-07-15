import { NextResponse } from "next/server";
import {
  ensureUrl,
  isGroupNotFound,
  parseEmail,
  parseOptionalGroupId,
  toClientLink,
} from "@/lib/api";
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

    const links = await getStore().listLinks(email);

    return NextResponse.json({ links: links.map(toClientLink) });
  } catch (error) {
    console.error("GET /api/links", error);
    return NextResponse.json(
      { error: "Não foi possível listar os links." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = parseEmail(body.email);
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const url = typeof body.url === "string" ? ensureUrl(body.url) : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const groupId = parseOptionalGroupId(body.groupId);

    if (!email) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    if (groupId === undefined) {
      return NextResponse.json(
        { error: "Grupo inválido." },
        { status: 400 },
      );
    }

    if (!title || !url) {
      return NextResponse.json(
        { error: "Título e URL são obrigatórios." },
        { status: 400 },
      );
    }

    try {
      new URL(url);
    } catch {
      return NextResponse.json({ error: "URL inválida." }, { status: 400 });
    }

    const link = await getStore().createLink({
      userEmail: email,
      groupId,
      title,
      url,
      description,
    });

    return NextResponse.json({ link: toClientLink(link) }, { status: 201 });
  } catch (error) {
    if (isGroupNotFound(error)) {
      return NextResponse.json(
        { error: "Grupo não encontrado." },
        { status: 400 },
      );
    }
    console.error("POST /api/links", error);
    return NextResponse.json(
      { error: "Não foi possível criar o link." },
      { status: 500 },
    );
  }
}
