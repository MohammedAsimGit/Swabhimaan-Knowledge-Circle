#!/usr/bin/env node
/**
 * Copies the local JSON fallback store (.data/students.json, .data/leaders.json)
 * into MongoDB, using the same database name the app uses ("swabhimaan").
 *
 * Usage:
 *   node --env-file=.env.local scripts/seed-mongo-from-json.mjs
 * or
 *   npm run seed:mongo
 *
 * Safe to re-run: records are upserted by unique key (student phone / leader name).
 * It never prints the connection string.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

const DB_NAME = process.env.MONGODB_DB || "swabhimaan";
const uri = process.env.MONGODB_URI;

const mask = (value) => String(value ?? "").replace(/:\/\/[^@]*@/, "://***@");

if (!uri) {
  console.error(
    [
      "MONGODB_URI is not set, so there is nowhere to copy the data to.",
      "",
      "1. Open .env.local at the project root.",
      "2. Fill in both lines and remove the leading '# ' from each:",
      "     MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/swabhimaan?retryWrites=true&w=majority",
      "     MONGODB_DB=swabhimaan",
      "3. Run: npm run seed:mongo",
    ].join("\n")
  );
  process.exit(1);
}

async function readJson(relativePath) {
  try {
    const raw = await fs.readFile(path.join(process.cwd(), relativePath), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const leaders = await readJson(".data/leaders.json");
const students = await readJson(".data/students.json");

console.log(`local JSON: ${leaders.length} leaders, ${students.length} students`);

try {
  await mongoose.connect(uri, { dbName: DB_NAME, serverSelectionTimeoutMS: 15000 });
} catch (error) {
  console.error("Connection failed:", error?.name, mask(error?.message));
  process.exit(1);
}

const db = mongoose.connection.db;
console.log(`connected to database "${db.databaseName}"`);

// Unique indexes so the import cannot create duplicates.
await db.collection("leaders").createIndex({ name: 1 }, { unique: true });
await db.collection("students").createIndex({ phone: 1 }, { unique: true });

for (const leader of leaders) {
  if (!leader?.name) continue;
  const target = Number(leader.target);
  await db.collection("leaders").updateOne(
    { name: leader.name },
    {
      $set: {
        name: leader.name,
        role: leader.role || "Mobilization Lead",
        phone: leader.phone || "",
        target: Number.isFinite(target) ? target : 20,
      },
      $setOnInsert: {
        createdAt: leader.createdAt ? new Date(leader.createdAt) : new Date(),
      },
      $currentDate: { updatedAt: true },
    },
    { upsert: true }
  );
}

for (const student of students) {
  if (!student?.phone) continue;
  await db.collection("students").updateOne(
    { phone: student.phone },
    {
      $set: {
        name: student.name,
        phone: student.phone,
        class: student.class,
        degree: student.degree,
        status: student.status === "50/50" ? "50/50" : "100%",
        addedByLeader: student.addedByLeader,
      },
      $setOnInsert: {
        createdAt: student.createdAt ? new Date(student.createdAt) : new Date(),
      },
      $currentDate: { updatedAt: true },
    },
    { upsert: true }
  );
}

const [studentCount, leaderCount] = await Promise.all([
  db.collection("students").countDocuments(),
  db.collection("leaders").countDocuments(),
]);

console.log(`done → students collection: ${studentCount}, leaders collection: ${leaderCount}`);
console.log("Open Atlas → Database → swabhimaan to confirm.");

await mongoose.disconnect();
