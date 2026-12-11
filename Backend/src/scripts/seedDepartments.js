import 'dotenv/config';
import mongoose from 'mongoose';

import connectDB from '../config/db.js';
import Department from '../models/Department.model.js';

const DEFAULT_DEPARTMENTS = [
  { name: 'Development', description: 'Software Development Team' },
  { name: 'Human Resources', description: 'People and hiring' },
  { name: 'Finance', description: 'Accounts and payroll' },
  { name: 'Sales', description: 'Sales and business development' },
  { name: 'Marketing', description: 'Brand and marketing' },
  { name: 'Quality Assurance', description: 'Testing and quality' }
];

const seedDepartments = async () => {
  try {
    await connectDB();

    for (const dept of DEFAULT_DEPARTMENTS) {
      // Insert only if missing; existing departments are left unchanged
      const result = await Department.updateOne(
        { name: dept.name },
        { $setOnInsert: dept },
        { upsert: true }
      );
      console.log(`${dept.name}: ${result.upsertedCount ? 'created' : 'already exists'}`);
    }
  } catch (error) {
    console.error('Department seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDepartments();
