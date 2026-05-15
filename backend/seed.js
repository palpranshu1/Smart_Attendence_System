import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Subject from './models/Subject.js';
import Attendance from './models/Attendance.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing
    await User.deleteMany();
    await Subject.deleteMany();
    await Attendance.deleteMany();

    // Create Admin
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@attendance.com',
      password: password, // Note: Model hashes it again if not careful, but we are writing directly to db or passing raw string. 
      // model has pre('save') hook, so we should just pass raw 'password123'.
    });

    // Let's rely on model's pre save:
    await User.deleteMany(); // Reset 
    const createRawUser = async (name, email, role) => {
       const u = await User.create({ name, email, password: 'password123', role });
       return u;
    }

    const adminUser = await createRawUser('Admin', 'admin@mail.com', 'Admin');
    const teacher1 = await createRawUser('Professor Smith', 'smith@mail.com', 'Teacher');
    
    const student1 = await createRawUser('John Doe', 'john@mail.com', 'Student');
    const student2 = await createRawUser('Jane Roe', 'jane@mail.com', 'Student');

    // Create Subjects
    const sub1 = await Subject.create({
      name: 'Computer Networks',
      code: 'CS301',
      teacher: teacher1._id,
      students: [student1._id, student2._id]
    });

    const sub2 = await Subject.create({
      name: 'Software Engineering',
      code: 'CS302',
      teacher: teacher1._id,
      students: [student1._id]
    });

    console.log('Seed applied successfully!');
    console.log('Admin Login -> admin@mail.com / password123');
    console.log('Teacher Login -> smith@mail.com / password123');
    console.log('Student Login -> john@mail.com / password123');

    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedData();
