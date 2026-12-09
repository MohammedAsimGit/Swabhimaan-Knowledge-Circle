import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEvent extends Document {
  title: string;
  date: string;
  time: string;
  venue: string;
  host: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true, trim: true }, // ISO date, e.g. 2026-12-13
    time: { type: String, trim: true, default: "" },
    venue: { type: String, trim: true, default: "" },
    host: { type: String, trim: true, default: "" },
    // Only one event can be featured on the home page at a time.
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

export default Event;
