import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILeader extends Document {
  name: string;
  role: string;
  phone: string;
  target: number;
  createdAt: Date;
  updatedAt: Date;
}

const LeaderSchema = new Schema<ILeader>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    role: { type: String, trim: true, default: "Mobilization Lead" },
    phone: { type: String, trim: true, default: "" },
    target: { type: Number, default: 20, min: 0 },
  },
  { timestamps: true }
);

const Leader: Model<ILeader> =
  mongoose.models.Leader || mongoose.model<ILeader>("Leader", LeaderSchema);

export default Leader;
