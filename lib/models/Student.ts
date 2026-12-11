import mongoose, { Schema, Document, Model } from "mongoose";

export type StudentStatus = "100%" | "50/50";

export interface IReferral {
  name: string;
  /** Marked on the Attendance page on event day. */
  isPresent: boolean;
}

export interface IStudent extends Document {
  name: string;
  phone: string;
  class: string;
  degree: string;
  status: StudentStatus;
  addedByLeader: string;
  /** Friends the main student brings. Names only — no phone numbers. */
  referrals: IReferral[];
  /** Marked on the Attendance page on event day. */
  isPresent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true }, // Prevents duplicates
    class: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["100%", "50/50"],
      required: true,
      default: "100%",
    },
    addedByLeader: { type: String, required: true, trim: true },
    isPresent: { type: Boolean, default: false },
    referrals: [
      {
        name: { type: String, required: true, trim: true },
        isPresent: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

// Indexes for the queries this app runs most: duplicate-phone checks,
// grouping by leader, and the newest-first list.
StudentSchema.index({ phone: 1 });
StudentSchema.index({ addedByLeader: 1 });
StudentSchema.index({ createdAt: -1 });

const Student: Model<IStudent> =
  mongoose.models.Student || mongoose.model<IStudent>("Student", StudentSchema);

export default Student;
