import { promises as fs } from "fs";
import path from "path";
import dbConnect, { hasMongoUri } from "./mongodb";
import Student from "./models/Student";
import type { StudentStatus } from "./models/Student";

export type { StudentStatus };

export interface ReferralInput {
  name: string;
  /** Marked on the Attendance page on event day. */
  isPresent: boolean;
}

export interface StudentInput {
  name: string;
  phone: string;
  class: string;
  degree: string;
  status: StudentStatus;
  addedByLeader: string;
  /** Friends the student brings. Name only, no phone number. */
  referrals: ReferralInput[];
  /** Marked on the Attendance page on event day. */
  isPresent: boolean;
}

export interface StudentRecord extends StudentInput {
  id: string;
  createdAt: string;
}

/** Raised when the phone number is already registered (mirrors Mongo's 11000). */
export class DuplicatePhoneError extends Error {
  code = 11000;

  constructor(message = "This phone number is already registered by another leader!") {
    super(message);
    this.name = "DuplicatePhoneError";
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/* -------------------------------------------------------------------------- */
/*  Local development fallback                                                */
/*                                                                            */
/*  The Mongoose model above is the production path. When MONGODB_URI is not  */
/*  set (fresh clone, UI work, CI) the app keeps working against a JSON file  */
/*  so the drawer and the duplicate-phone guard can still be exercised.       */
/* -------------------------------------------------------------------------- */

const FALLBACK_FILE = path.join(process.cwd(), ".data", "students.json");

interface FallbackRecord extends StudentInput {
  _id: string;
  createdAt: string;
  updatedAt: string;
}

async function readFallback(): Promise<FallbackRecord[]> {
  try {
    const raw = await fs.readFile(FALLBACK_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeFallback(records: FallbackRecord[]) {
  await fs.mkdir(path.dirname(FALLBACK_FILE), { recursive: true });
  await fs.writeFile(FALLBACK_FILE, JSON.stringify(records, null, 2), "utf8");
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

export function normalizePhone(value: string): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  // Strip a leading country code / trunk prefix so 09876543210 and +91 98765 43210 match.
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function toRecord(doc: any): StudentRecord {
  return {
    id: String(doc._id),
    name: doc.name,
    phone: doc.phone,
    class: doc.class,
    degree: doc.degree,
    status: doc.status,
    addedByLeader: doc.addedByLeader,
    referrals: parseReferrals(doc.referrals),
    isPresent: Boolean(doc.isPresent),
    createdAt: new Date(doc.createdAt ?? Date.now()).toISOString(),
  };
}

/** Keep only referral names that are not empty, and keep their attendance mark. */
export function parseReferrals(value: any): ReferralInput[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => ({
      name: String(entry?.name ?? (typeof entry === "string" ? entry : "")).trim(),
      isPresent: Boolean(entry?.isPresent),
    }))
    .filter((entry) => entry.name.length > 0);
}

export function validateStudentInput(body: any): StudentInput {
  const name = String(body?.name ?? "").trim();
  const phone = normalizePhone(body?.phone);
  const className = String(body?.class ?? "").trim();
  const degree = String(body?.degree ?? "").trim();
  const status = body?.status === "50/50" ? "50/50" : "100%";
  const addedByLeader = String(body?.addedByLeader ?? "").trim();
  const referrals = parseReferrals(body?.referrals);
  const isPresent = Boolean(body?.isPresent);

  if (!name) throw new ValidationError("Student name is required.");
  if (!/^\d{10}$/.test(phone))
    throw new ValidationError("Enter a valid 10-digit phone number.");
  if (!className) throw new ValidationError("Class is required.");
  if (!degree) throw new ValidationError("Degree is required.");
  if (!addedByLeader) throw new ValidationError("Select the leader who is adding this student.");

  return { name, phone, class: className, degree, status, addedByLeader, referrals, isPresent };
}

/* -------------------------------------------------------------------------- */
/*  Data access                                                               */
/* -------------------------------------------------------------------------- */

export async function getStudents(): Promise<StudentRecord[]> {
  if (!hasMongoUri) {
    const records = await readFallback();
    return records
      .map(toRecord)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }

  await dbConnect();
  const docs = await Student.find({}).sort({ createdAt: -1 }).lean();
  return docs.map(toRecord);
}

export async function createStudent(body: any): Promise<StudentRecord> {
  const input = validateStudentInput(body);

  if (!hasMongoUri) {
    const records = await readFallback();
    if (records.some((r) => normalizePhone(r.phone) === input.phone)) {
      throw new DuplicatePhoneError();
    }
    const now = new Date().toISOString();
    const record: FallbackRecord = {
      ...input,
      _id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now,
      updatedAt: now,
    };
    await writeFallback([record, ...records]);
    return toRecord(record);
  }

  await dbConnect();
  try {
    const doc = await Student.create(input);
    return toRecord(doc.toObject());
  } catch (error: any) {
    if (error?.code === 11000) throw new DuplicatePhoneError();
    throw error;
  }
}

/** Update one student. Returns null when the id does not exist. */
export async function updateStudent(
  id: string,
  body: any
): Promise<StudentRecord | null> {
  if (!hasMongoUri) {
    const records = await readFallback();
    const index = records.findIndex((record) => record._id === id);
    if (index === -1) return null;

    const input = validateStudentInput({ ...records[index], ...body });
    if (
      records.some(
        (record, i) => i !== index && normalizePhone(record.phone) === input.phone
      )
    ) {
      throw new DuplicatePhoneError(
        "This phone number is already registered to another student!"
      );
    }

    const updated: FallbackRecord = {
      ...records[index],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    records[index] = updated;
    await writeFallback(records);
    return toRecord(updated);
  }

  await dbConnect();

  let existing;
  try {
    existing = await Student.findById(id);
  } catch {
    return null; // malformed ObjectId
  }
  if (!existing) return null;

  const input = validateStudentInput({ ...existing.toObject(), ...body });

  const clash = await Student.findOne({
    phone: input.phone,
    _id: { $ne: id },
  }).lean();
  if (clash) {
    throw new DuplicatePhoneError(
      "This phone number is already registered to another student!"
    );
  }

  try {
    const updated = await Student.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    });
    return updated ? toRecord(updated.toObject()) : null;
  } catch (error: any) {
    if (error?.code === 11000) {
      throw new DuplicatePhoneError(
        "This phone number is already registered to another student!"
      );
    }
    throw error;
  }
}

/* -------------------------------------------------------------------------- */
/*  Attendance                                                                */
/* -------------------------------------------------------------------------- */

export interface AttendanceUpdate {
  _id: string;
  isPresent: boolean;
  referrals?: { name?: string; isPresent?: boolean }[];
}

/**
 * Mark who came to the event. A referral is matched by its position in the
 * student's referral list, then by name as a fallback.
 */
export async function saveAttendance(
  updates: AttendanceUpdate[]
): Promise<number> {
  let changed = 0;

  if (!hasMongoUri) {
    const records = await readFallback();
    const now = new Date().toISOString();
    const byId = new Map<string, FallbackRecord>();

    for (const record of records) {
      const update = updates.find((entry) => String(entry?._id) === record._id);
      if (!update) {
        byId.set(record._id, record);
        continue;
      }
      const given = Array.isArray(update.referrals) ? update.referrals : [];
      const referrals = (record.referrals ?? []).map((referral, index) => {
        const match =
          given[index] ?? given.find((entry) => entry?.name === referral.name);
        return {
          name: referral.name,
          isPresent: match ? Boolean(match.isPresent) : referral.isPresent,
        };
      });
      byId.set(record._id, {
        ...record,
        isPresent: Boolean(update.isPresent),
        referrals,
        updatedAt: now,
      });
      changed += 1;
    }

    if (changed) await writeFallback(records.map((r) => byId.get(r._id) ?? r));
    return changed;
  }

  await dbConnect();

  for (const update of updates) {
    const id = String(update?._id ?? "");
    if (!/^[a-f\d]{24}$/i.test(id)) continue;

    const existing: any = await Student.findById(id).lean();
    if (!existing) continue;

    const given = Array.isArray(update.referrals) ? update.referrals : [];
    const referrals = (existing.referrals ?? []).map(
      (referral: any, index: number) => {
        const match =
          given[index] ??
          given.find((entry) => entry?.name === referral?.name);
        return {
          name: referral?.name,
          isPresent: match ? Boolean(match.isPresent) : Boolean(referral?.isPresent),
        };
      }
    );

    await Student.findByIdAndUpdate(
      id,
      { isPresent: Boolean(update.isPresent), referrals },
      { new: true, runValidators: true }
    );
    changed += 1;
  }

  return changed;
}

/**
 * Rename the leader on every student record (cascading rename).
 * Returns how many records changed.
 */
export async function renameStudentsLeader(
  oldName: string,
  newName: string
): Promise<number> {
  if (!hasMongoUri) {
    const records = await readFallback();
    let changed = 0;
    const now = new Date().toISOString();
    const next = records.map((record) => {
      if (record.addedByLeader !== oldName) return record;
      changed += 1;
      return { ...record, addedByLeader: newName, updatedAt: now };
    });
    if (changed) await writeFallback(next);
    return changed;
  }

  await dbConnect();
  const result = await Student.updateMany(
    { addedByLeader: oldName },
    { $set: { addedByLeader: newName } }
  );
  return result.modifiedCount ?? 0;
}

/** Reassign a deleted leader's students instead of losing the registrations. */
export async function unassignStudentsLeader(
  leaderName: string,
  replacement = "Unassigned (Deleted Leader)"
): Promise<number> {
  return renameStudentsLeader(leaderName, replacement);
}

/** Delete one student. Returns false when the id does not exist. */
export async function deleteStudent(id: string): Promise<boolean> {
  if (!hasMongoUri) {
    const records = await readFallback();
    const remaining = records.filter((record) => record._id !== id);
    if (remaining.length === records.length) return false;
    await writeFallback(remaining);
    return true;
  }

  await dbConnect();
  try {
    const deleted = await Student.findByIdAndDelete(id);
    return Boolean(deleted);
  } catch {
    return false; // malformed ObjectId
  }
}
