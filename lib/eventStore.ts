import { promises as fs } from "fs";
import path from "path";
import dbConnect, { hasMongoUri } from "./mongodb";
import Event from "./models/Event";

export interface EventRecord {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  host: string;
  isActive: boolean;
}

export class EventValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EventValidationError";
  }
}

/* -------------------------------------------------------------------------- */
/*  Local fallback (same pattern as the students and leaders stores)          */
/* -------------------------------------------------------------------------- */

const FALLBACK_FILE = path.join(process.cwd(), ".data", "events.json");

interface FallbackEvent extends EventRecord {
  createdAt: string;
  updatedAt: string;
}

const SEED_EVENT = {
  title: "Swabhimaan Knowledge Circle - Launch",
  date: "2026-12-13",
  time: "10:00 AM",
  venue: "Karumariamma Function Hall",
  host: "Gaurav Sureka",
  isActive: true,
};

function seedRecords(): FallbackEvent[] {
  const now = new Date().toISOString();
  return [{ ...SEED_EVENT, id: "seed-launch-2026", createdAt: now, updatedAt: now }];
}

async function readFallback(): Promise<FallbackEvent[]> {
  try {
    const raw = await fs.readFile(FALLBACK_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    const seeded = seedRecords();
    await writeFallback(seeded);
    return seeded;
  }
}

async function writeFallback(records: FallbackEvent[]) {
  await fs.mkdir(path.dirname(FALLBACK_FILE), { recursive: true });
  await fs.writeFile(FALLBACK_FILE, JSON.stringify(records, null, 2), "utf8");
}

function toRecord(doc: any): EventRecord {
  return {
    id: String(doc._id ?? doc.id),
    title: doc.title,
    date: doc.date,
    time: doc.time ?? "",
    venue: doc.venue ?? "",
    host: doc.host ?? "",
    isActive: Boolean(doc.isActive),
  };
}

/* -------------------------------------------------------------------------- */
/*  Validation                                                                */
/* -------------------------------------------------------------------------- */

export function validateEventInput(body: any) {
  const title = String(body?.title ?? "").trim();
  const date = String(body?.date ?? "").trim();
  const time = String(body?.time ?? "").trim();
  const venue = String(body?.venue ?? "").trim();
  const host = String(body?.host ?? "").trim();
  const isActive = Boolean(body?.isActive);

  if (!title) throw new EventValidationError("Event title is required.");
  if (!date) throw new EventValidationError("Event date is required.");

  return { title, date, time, venue, host, isActive };
}

/* -------------------------------------------------------------------------- */
/*  Data access                                                               */
/* -------------------------------------------------------------------------- */

export async function getEvents(activeOnly = false): Promise<EventRecord[]> {
  if (!hasMongoUri) {
    const records = await readFallback();
    return records
      .filter((record) => (activeOnly ? record.isActive : true))
      .slice()
      .sort((a, b) => (a.date < b.date ? -1 : 1))
      .map(toRecord);
  }

  await dbConnect();

  const count = await Event.estimatedDocumentCount();
  if (count === 0) {
    await Event.create(SEED_EVENT);
  }

  const docs = await Event.find(activeOnly ? { isActive: true } : {})
    .sort({ date: 1, createdAt: 1 })
    .lean();
  return docs.map(toRecord);
}

/** The event featured on the home page, or null when none is featured. */
export async function getActiveEvent(): Promise<EventRecord | null> {
  const [event] = await getEvents(true);
  return event ?? null;
}

export async function createEvent(body: any): Promise<EventRecord> {
  const input = validateEventInput(body);

  if (!hasMongoUri) {
    const records = await readFallback();
    const now = new Date().toISOString();
    const record: FallbackEvent = {
      ...input,
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now,
      updatedAt: now,
    };
    const next = input.isActive
      ? records.map((r) => ({ ...r, isActive: false }))
      : records;
    await writeFallback([record, ...next]);
    return toRecord(record);
  }

  await dbConnect();
  // Only one featured event: clear the flag everywhere before setting it here.
  if (input.isActive) {
    await Event.updateMany({}, { $set: { isActive: false } });
  }
  const doc = await Event.create(input);
  return toRecord(doc.toObject());
}

/** Update one event. Returns null when the id does not exist. */
export async function updateEvent(id: string, body: any): Promise<EventRecord | null> {
  if (!hasMongoUri) {
    const records = await readFallback();
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) return null;

    const input = validateEventInput({ ...records[index], ...body });
    const updated: FallbackEvent = {
      ...records[index],
      ...input,
      updatedAt: new Date().toISOString(),
    };
    const next = records.map((record, i) => {
      if (i === index) return updated;
      return input.isActive ? { ...record, isActive: false } : record;
    });
    await writeFallback(next);
    return toRecord(updated);
  }

  await dbConnect();

  let existing;
  try {
    existing = await Event.findById(id);
  } catch {
    return null; // malformed ObjectId
  }
  if (!existing) return null;

  const input = validateEventInput({ ...existing.toObject(), ...body });

  if (input.isActive) {
    await Event.updateMany({ _id: { $ne: id } }, { $set: { isActive: false } });
  }

  const updated = await Event.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });
  return updated ? toRecord(updated.toObject()) : null;
}

/** Delete one event. Returns false when the id does not exist. */
export async function deleteEvent(id: string): Promise<boolean> {
  if (!hasMongoUri) {
    const records = await readFallback();
    const remaining = records.filter((record) => record.id !== id);
    if (remaining.length === records.length) return false;
    await writeFallback(remaining);
    return true;
  }

  await dbConnect();
  try {
    const deleted = await Event.findByIdAndDelete(id);
    return Boolean(deleted);
  } catch {
    return false; // malformed ObjectId
  }
}
