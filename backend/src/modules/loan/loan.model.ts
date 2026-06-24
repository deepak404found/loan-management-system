import mongoose, { Document, Schema, Types } from 'mongoose';
import { LoanStatus } from '../../shared/constants/enums.js';

export interface ILoan extends Document {
  borrowerId: Types.ObjectId;
  amount: number;
  tenureDays: number;
  interestRate: number;
  interestAmount: number;
  totalRepayment: number;
  status: LoanStatus;
  rejectionReason?: string;
  sanctionedAt?: Date;
  disbursedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const loanSchema = new Schema<ILoan>(
  {
    borrowerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    tenureDays: { type: Number, required: true },
    interestRate: { type: Number, required: true },
    interestAmount: { type: Number, required: true },
    totalRepayment: { type: Number, required: true },
    status: { type: String, enum: Object.values(LoanStatus), required: true },
    rejectionReason: { type: String },
    sanctionedAt: { type: Date },
    disbursedAt: { type: Date },
    closedAt: { type: Date },
  },
  { timestamps: true },
);

loanSchema.index({ borrowerId: 1 });
loanSchema.index({ status: 1 });
loanSchema.index({ status: 1, createdAt: -1 });

export const Loan = mongoose.model<ILoan>('Loan', loanSchema);
