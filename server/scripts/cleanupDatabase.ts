import { connectDB } from '../config/database.js';
import mongoose from 'mongoose';

/**
 * Script to clean up the database by removing all data
 * WARNING: This will delete ALL data from the database
 * Use with caution!
 */

async function cleanupDatabase() {
  try {
    console.log('🧹 Starting database cleanup...');
    console.log('⚠️  WARNING: This will delete ALL data from the database!');

    // Connect to database
    await connectDB();
    console.log('✓ Connected to database');

    // Get all collections
    const collections = await mongoose.connection.db.collections();
    console.log(`📦 Found ${collections.length} collection(s)`);

    // Delete data from all collections
    let totalDeleted = 0;
    for (const collection of collections) {
      const result = await collection.deleteMany({});
      console.log(`   - ${collection.collectionName}: ${result.deletedCount} document(s) deleted`);
      totalDeleted += result.deletedCount;
    }

    console.log(`\n✓ Database cleanup completed`);
    console.log(`   Total documents deleted: ${totalDeleted}`);

    // Close database connection
    await mongoose.connection.close();
    console.log('✓ Database connection closed');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning up database:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace available');
    process.exit(1);
  }
}

// Confirmation prompt (only run if explicitly called)
const args = process.argv.slice(2);
if (args.includes('--confirm')) {
  cleanupDatabase();
} else {
  console.log('⚠️  Database cleanup requires confirmation');
  console.log('   This will DELETE ALL DATA from the database');
  console.log('\n   To proceed, run:');
  console.log('   npm run db:clean -- --confirm');
  console.log('   or');
  console.log('   cd server && npm run db:clean -- --confirm');
  process.exit(0);
}
