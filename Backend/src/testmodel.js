import dotenv from 'dotenv';
import mongoose from 'mongoose';

import User from './models/User.model.js';
import Employee from './models/Employee.model.js';
import Department from './models/Department.model.js';

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

try {
   await Department.create({
    name: 'Development',
    description: 'Software Development Team'
});

} catch (error) {
    console.log('Error:', error.message);
}

await mongoose.disconnect();