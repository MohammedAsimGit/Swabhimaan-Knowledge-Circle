import { NextResponse } from "next/server";
import { EventValidationError, createEvent, getEvents } from "@/lib/eventStore";

export const dynamic = "force-dynamic";

// GET /api/events          → every event
// GET /api/events?active=true → only the event featured on the home page
export async function GET(req: Request) {
  try {
    const activeOnly = new URL(req.url).searchParams.get("active") === "true";
    const events = await getEvents(activeOnly);
    return NextResponse.json({ success: true, data: events });
  } catch (error) {
    console.error("GET /api/events failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const event = await createEvent(body);
    return NextResponse.json({ success: true, data: event }, { status: 201 });
  } catch (error: any) {
    if (error instanceof EventValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }

    console.error("POST /api/events failed", error);
    return NextResponse.json(
      { success: false, error: "Failed to create event" },
      { status: 500 }
    );
  }
}
