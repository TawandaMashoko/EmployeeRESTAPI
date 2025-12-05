import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName:  { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    department:{ type: String, default: "General" },
    position:  { type: String, default: "Staff" },
    isActive:  { type: Boolean, default: true },
    startDate: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// helpful index for lookups
employeeSchema.index({ email: 1 });

export const Employee = mongoose.model("Employee", employeeSchema);
