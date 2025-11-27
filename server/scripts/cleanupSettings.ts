import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Settings } from '../models/Settings';

// Load environment variables
dotenv.config({ path: '../.env' });

async function cleanupSettings() {
  try {
    console.log('Connecting to database...');

    const dbUrl = process.env.DATABASE_URL || 'mongodb://localhost:27017/quickmsg';
    await mongoose.connect(dbUrl);

    console.log('Connected to database');

    // Remove all existing settings documents
    const result = await Settings.deleteMany({});
    console.log(`Deleted ${result.deletedCount} settings documents`);

    console.log('Settings cleanup completed successfully');

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error during cleanup:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

cleanupSettings();
