import { Schema, model } from "mongoose";

const ngoRecordSchema = new Schema(
  {
    beneficiaryName: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
    location: { type: String, required: true },
    contactNumber: { type: String, required: true },
    activityType: { type: String, required: true },
    remarks: { type: String, required: true },
    date: { type: Date, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["resolved", "ongoing", "failed"],
      required: true,
    },
  },
  { timestamps: true }
);

export const NgoRecord = model("NgoRecord", ngoRecordSchema);
