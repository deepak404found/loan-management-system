import mongoose, { Document, Schema, Types } from 'mongoose';
import { EmploymentMode } from '../../shared/constants/enums.js';

export interface IBorrowerProfile extends Document {
  userId: Types.ObjectId;
  fullName: string;
  pan: string;
  dob: Date;
  monthlySalary: number;
  employmentMode: EmploymentMode;
  salarySlipUrl?: string;
  isEligible: boolean;
  breReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const borrowerProfileSchema = new Schema<IBorrowerProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    fullName: { type: String, required: true },
    pan: { type: String, required: true, unique: true, uppercase: true },
    dob: { type: Date, required: true },
    monthlySalary: { type: Number, required: true },
    employmentMode: { type: String, enum: Object.values(EmploymentMode), required: true },
    salarySlipUrl: { type: String },
    isEligible: { type: Boolean, required: true, default: false },
    breReason: { type: String },
  },
  { timestamps: true },
);

export const BorrowerProfile = mongoose.model<IBorrowerProfile>(
  'BorrowerProfile',
  borrowerProfileSchema,
);
