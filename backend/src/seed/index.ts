import bcrypt from 'bcrypt';
import { connectDatabase } from '../config/database.js';
import { Role, UserType } from '../shared/constants/enums.js';
import { User } from '../modules/auth/user.model.js';

const SEED_USERS = [
  { email: 'admin@lms.com', name: 'Admin', role: Role.ADMIN, userType: UserType.STAFF },
  { email: 'sales@lms.com', name: 'Sales User', role: Role.SALES, userType: UserType.STAFF },
  { email: 'sanction@lms.com', name: 'Sanction User', role: Role.SANCTION, userType: UserType.STAFF },
  {
    email: 'disbursement@lms.com',
    name: 'Disbursement User',
    role: Role.DISBURSEMENT,
    userType: UserType.STAFF,
  },
  {
    email: 'collection@lms.com',
    name: 'Collection User',
    role: Role.COLLECTION,
    userType: UserType.STAFF,
  },
  {
    email: 'borrower@lms.com',
    name: 'Borrower User',
    role: Role.BORROWER,
    userType: UserType.BORROWER,
  },
];

const SEED_PASSWORD = 'Password@123';

async function seed() {
  await connectDatabase();

  for (const user of SEED_USERS) {
    const existing = await User.findOne({ email: user.email });
    if (existing) {
      console.log(`Skipped (exists): ${user.email}`);
      continue;
    }

    const hashedPassword = await bcrypt.hash(SEED_PASSWORD, 10);
    await User.create({
      ...user,
      password: hashedPassword,
    });
    console.log(`Created: ${user.email}`);
  }

  console.log('Seed completed');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
