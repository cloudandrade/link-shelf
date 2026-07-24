import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

function describeError(error: unknown): string {
  if (error instanceof Error) {
    const extras =
      "code" in error && error.code != null ? ` [code=${String(error.code)}]` : "";
    return `${error.name}: ${error.message}${extras}`;
  }
  return String(error);
}

export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    const message =
      "Defina a variável MONGODB_URI no arquivo .env.local (connection string do MongoDB Atlas).";
    console.error("[mongodb] URI ausente —", message);
    throw new Error(message);
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    console.log("[mongodb] Conectando...");
    cached.promise = mongoose.connect(uri).then(
      (conn) => {
        console.log("[mongodb] Conexão estabelecida.");
        return conn;
      },
      (error: unknown) => {
        console.error(
          "[mongodb] Falha na conexão —",
          describeError(error),
        );
        cached.promise = null;
        throw error;
      },
    );
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error(
      "[mongodb] Erro ao obter conexão —",
      describeError(error),
    );
    throw error;
  }
}
