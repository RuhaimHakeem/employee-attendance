import { model, models, Schema, Types, type InferSchemaType } from "mongoose";

const attendanceSchema = new Schema(
  {
    employee: {
      type: Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    employeeId: {
      type: Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    checkedInAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    employeeCoordinates: {
      latitude: {
        type: Number,
        required: true,
      },
      longitude: {
        type: Number,
        required: true,
      },
      accuracy: Number,
    },
    shopCoordinates: {
      latitude: {
        type: Number,
        required: true,
      },
      longitude: {
        type: Number,
        required: true,
      },
    },
    distanceFromShopMeters: {
      type: Number,
      required: true,
    },
    allowedRadiusMeters: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["ON_TIME", "LATE"],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export type AttendanceDocument = InferSchemaType<typeof attendanceSchema>;

export const Attendance =
  models.Attendance || model("Attendance", attendanceSchema);
