import { model, models, Schema, type InferSchemaType } from "mongoose";

const employeeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["employee", "admin"],
      default: "employee",
    },
    shiftStartTime: {
      type: String,
      required: true,
      default: "09:00",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export type EmployeeDocument = InferSchemaType<typeof employeeSchema>;

export const Employee = models.Employee || model("Employee", employeeSchema);
