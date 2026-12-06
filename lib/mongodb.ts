import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string | undefined;

/** True when a connection string is configured (see .env.local). */
export const hasMongoUri = Boolean(MONGODB_URI);

const DEFAULT_DB_NAME = "swabhimaan";

/**
 * Pull the database name out of a connection string's path, e.g.
 * mongodb+srv://user:pass@cluster0.mongodb.net/swabhimaan?retryWrites=true
 *
 * A URI without a path makes the driver silently use the `test` database, so
 * we never let that happen: the name falls back to "swabhimaan".
 */
function databaseNameFromUri(uri: string): string | undefined {
  const withoutQuery = uri.split("?")[0];
  const afterCredentials = withoutQuery.split("@").pop() ?? "";
  const slash = afterCredentials.indexOf("/");
  if (slash === -1) return undefined;

  const name = afterCredentials.slice(slash + 1).trim();
  return name || undefined;
}

/** Explicit MONGODB_DB wins, then the URI path, then "swabhimaan". */
export const databaseName =
  process.env.MONGODB_DB || databaseNameFromUri(MONGODB_URI ?? "") || DEFAULT_DB_NAME;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

let cached: MongooseCache = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (!MONGODB_URI) {
    throw new Error(
      "Please define the MONGODB_URI environment variable inside .env.local"
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
      dbName: databaseName,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((m) => {
      if (process.env.NODE_ENV !== "production") {
        console.log(`[mongodb] connected to database "${m.connection.name}"`);
      }
      return m;
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

export default dbConnect;
