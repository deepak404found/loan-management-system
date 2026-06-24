import mongoose, { Document, Schema, Types } from 'mongoose';
import { Role, UserType } from '../../shared/constants/enums.js';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  userType: UserType;
  role: Role;
  isActive: boolean;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    userType: { type: String, enum: Object.values(UserType), required: true },
    role: { type: String, enum: Object.values(Role), required: true },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

userSchema.index({ role: 1 });
userSchema.index({ userType: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
