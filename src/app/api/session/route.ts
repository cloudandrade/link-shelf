import { NextResponse } from "next/server";
import { parseEmail } from "@/lib/api";
import { getStore } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = parseEmail(body.email);

    if (!email) {
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    const name =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim()
        : undefined;

    const user = await getStore().upsertUser(email, name);

    return NextResponse.json({
      email: user.email,
      name: user.name ?? "",
    });
  } catch (error) {
    console.error("POST /api/session", error);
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
      return NextResponse.json(
        { error: "Informe um e-mail válido." },
        { status: 400 },
      );
    }

    const user = await getStore().getUser(email);

    if (!user) {
      return NextResponse.json(
        { error: "Usuário não encontrado." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      email: user.email,
      name: user.name ?? "",
    });
  } catch (error) {
    console.error("GET /api/session", error);
    return NextResponse.json(
      { error: "Não foi possível buscar a sessão." },
      { status: 500 },
    );
  }
}
