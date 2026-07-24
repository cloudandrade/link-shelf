import { NextResponse } from "next/server";
import { parseEmail } from "@/lib/api";
import { getStore } from "@/lib/storage";

function describeError(error: unknown): string {
  if (error instanceof Error) {
    const extras =
      "code" in error && error.code != null ? ` [code=${String(error.code)}]` : "";
    return `${error.name}: ${error.message}${extras}`;
  }
  return String(error);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = parseEmail(body.email);

    if (!email) {
      console.warn("[auth] POST /api/session — e-mail inválido");
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    const name =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim()
        : undefined;

    console.log(`[auth] Iniciando sessão para ${email}`);
    const user = await getStore().upsertUser(email, name);
    console.log(`[auth] Sessão ok — ${user.email}`);

    return NextResponse.json({
      email: user.email,
      name: user.name ?? "",
    });
  } catch (error) {
    console.error(
      "[auth] POST /api/session falhou —",
      describeError(error),
    );
    return NextResponse.json(
      { error: "Não foi possível iniciar a sessão." },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = parseEmail(searchParams.get("email"));

    if (!email) {
      console.warn("[auth] GET /api/session — e-mail inválido");
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    console.log(`[auth] Buscando sessão de ${email}`);
    const user = await getStore().getUser(email);

    if (!user) {
      console.warn(`[auth] Usuário não encontrado — ${email}`);
      return NextResponse.json(
        { error: "Usuário não encontrado." },
        { status: 404 },
      );
    }

    console.log(`[auth] Sessão encontrada — ${user.email}`);
    return NextResponse.json({
      email: user.email,
      name: user.name ?? "",
    });
  } catch (error) {
    console.error(
      "[auth] GET /api/session falhou —",
      describeError(error),
    );
    return NextResponse.json(
      { error: "Não foi possível buscar a sessão." },
      { status: 500 },
    );
  }
}
