import { promises as fs } from "fs";
import path from "path";
import dbConnect, { hasMongoUri } from "./mongodb";
import Leader from "./models/Leader";
import { LEADERS } from "./leaders";
import { renameStudentsLeader } from "./store";

export const UNASSIGNED_LEADER = "Unassigned (Deleted Leader)";

export interface LeaderRecord {
  id: string;
  name: string;
  role: string;
  phone: string;
  target: number;
}

export class DuplicateLeaderError extends Error {
  code = 11000;

  constructor(message = "A leader with this name already exists.") {
    super(message);
    this.name = "DuplicateLeaderError";
  }
}

export class LeaderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LeaderValidationError";
  }
}

/* -------------------------------------------------------------------------- */
/*  Local fallback (same pattern as the students store)                       */
/* -------------------------------------------------------------------------- */

const FALLBACK_FILE = path.join(process.cwd(), ".data", "leaders.json");

interface FallbackLeader extends LeaderRecord {
  createdAt: string;
  updatedAt: string;
}

const SEED_ROLE = "Mobilization Lead";
const SEED_TARGET = 20;

function seedRecords(): FallbackLeader[] {
  const now = new Date().toISOString();
  return LEADERS.map((name, index) => ({
    id: `seed-${index}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    name,
    role: SEED_ROLE,
    phone: "",
    target: SEED_TARGET,
    createdAt: now,
    updatedAt: now,
  }));
}

async function readFallback(): Promise<FallbackLeader[]> {
  try {
    const raw = await fs.readFile(FALLBACK_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // First run: bootstrap the original seven leaders so the drawer keeps working.
    const seeded = seedRecords();
    await writeFallback(seeded);
    return seeded;
  }
}

async function writeFallback(records: FallbackLeader[]) {
  await fs.mkdir(path.dirname(FALLBACK_FILE), { recursive: true });
  await fs.writeFile(FALLBACK_FILE, JSON.stringify(records, null, 2), "utf8");
}

function toRecord(doc: any): LeaderRecord {
  return {
    id: String(doc._id ?? doc.id),
    name: doc.name,
    role: doc.role ?? SEED_ROLE,
    phone: doc.phone ?? "",
    target: typeof doc.target === "number" ? doc.target : SEED_TARGET,
  };
}

/* -------------------------------------------------------------------------- */
/*  Validation                                                                */
/* -------------------------------------------------------------------------- */

export function validateLeaderInput(body: any) {
  const name = String(body?.name ?? "").trim();
  const role = String(body?.role ?? "").trim() || SEED_ROLE;
  const phone = String(body?.phone ?? "").trim();
  const targetRaw = body?.target;
  const target =
    targetRaw === undefined || targetRaw === null || targetRaw === ""
      ? SEED_TARGET
      : Number(targetRaw);

  if (!name) throw new LeaderValidationError("Leader name is required.");
  if (!Number.isFinite(target) || target < 0)
    throw new LeaderValidationError("Target must be a number of 0 or more.");

  return { name, role, phone, target };
}

/* -------------------------------------------------------------------------- */
/*  Data access                                                               */
/* -------------------------------------------------------------------------- */

export async function getLeaders(): Promise<LeaderRecord[]> {
  if (!hasMongoUri) {
    const records = await readFallback();
    return records
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(toRecord);
  }

  await dbConnect();

  const count = await Leader.estimatedDocumentCount();
  if (count === 0) {
    await Leader.insertMany(
      LEADERS.map((name) => ({ name, role: SEED_ROLE, phone: "", target: SEED_TARGET }))
    );
  }

  const docs = await Leader.find({}).sort({ name: 1 }).lean();
  return docs.map(toRecord);
}

export async function createLeader(body: any): Promise<LeaderRecord> {
  const input = validateLeaderInput(body);

  if (!hasMongoUri) {
    const records = await readFallback();
    if (records.some((r) => r.name.toLowerCase() === input.name.toLowerCase())) {
      throw new DuplicateLeaderError();
    }
    const now = new Date().toISOString();
    const record: FallbackLeader = {
      ...input,
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now,
      updatedAt: now,
    };
    await writeFallback([record, ...records]);
    return toRecord(record);
  }

  await dbConnect();
  try {
    const doc = await Leader.create(input);
    return toRecord(doc.toObject());
  } catch (error: any) {
    if (error?.code === 11000) throw new DuplicateLeaderError();
    throw error;
  }
}

/**
 * Update a leader. If the name changes, every student assigned to the old name
 * is renamed too, so the dashboard never shows a stale leader.
 */
export async function updateLeader(
  id: string,
  body: any
): Promise<{ leader: LeaderRecord; studentsUpdated: number } | null> {
  if (!hasMongoUri) {
    const records = await readFallback();
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) return null;

    const input = validateLeaderInput({ ...records[index], ...body });
    if (
      records.some(
        (record, i) => i !== index && record.name.toLowerCase() === input.name.toLowerCase()
      )
    ) {
      throw new DuplicateLeaderError();
    }

    const oldName = records[index].name;
    const updated: FallbackLeader = {
      ...records[index],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    records[index] = updated;
    await writeFallback(records);

    const studentsUpdated =
      oldName === input.name ? 0 : await renameStudentsLeader(oldName, input.name);

    return { leader: toRecord(updated), studentsUpdated };
  }

  await dbConnect();

  let existing;
  try {
    existing = await Leader.findById(id);
  } catch {
    return null;
  }
  if (!existing) return null;

  const input = validateLeaderInput({ ...existing.toObject(), ...body });

  const clash = await Leader.findOne({
    name: input.name,
    _id: { $ne: id },
  }).lean();
  if (clash) throw new DuplicateLeaderError();

  const oldName = existing.name;
  let updated;
  try {
    updated = await Leader.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    });
  } catch (error: any) {
    if (error?.code === 11000) throw new DuplicateLeaderError();
    throw error;
  }
  if (!updated) return null;

  const studentsUpdated =
    oldName === input.name ? 0 : await renameStudentsLeader(oldName, input.name);

  return { leader: toRecord(updated.toObject()), studentsUpdated };
}

/** Delete a leader, reassigning their students instead of leaving ghost names. */
export async function deleteLeader(
  id: string
): Promise<{ studentsUnassigned: number } | null> {
  if (!hasMongoUri) {
    const records = await readFallback();
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) return null;

    const [{ name }] = records.splice(index, 1);
    await writeFallback(records);
    const studentsUnassigned = await renameStudentsLeader(name, UNASSIGNED_LEADER);
    return { studentsUnassigned };
  }

  await dbConnect();

  let existing;
  try {
    existing = await Leader.findById(id);
  } catch {
    return null;
  }
  if (!existing) return null;

  const studentsUnassigned = await renameStudentsLeader(existing.name, UNASSIGNED_LEADER);
  await Leader.findByIdAndDelete(id);
  return { studentsUnassigned };
}
