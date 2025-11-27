import { connectDB } from '../config/database.js';
import User from '../models/User.js';
import { generatePasswordHash } from '../utils/password.js';
import { ROLES } from 'shared';

/**
 * Script to seed an admin user into the database
 * This is useful for initial setup and testing
 */

const ADMIN_EMAIL = 'admin@quickmsg.com';
const ADMIN_PASSWORD = 'Admin123!';

async function seedAdmin() {
  try {
    console.log('🌱 Starting admin user seed...');

    // Connect to database
    await connectDB();
    console.log('✓ Connected to database');

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      console.log(`   Email: ${ADMIN_EMAIL}`);
      console.log('   Skipping seed operation');
      process.exit(0);
    }

    // Create admin user
    console.log('Creating admin user...');
    const hashedPassword = await generatePasswordHash(ADMIN_PASSWORD);

    const adminUser = new User({
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: ROLES.ADMIN,
    });

    await adminUser.save();
    console.log('✓ Admin user created successfully');
    console.log('\n📋 Admin Credentials:');
    console.log(`   Email: ${ADMIN_EMAIL}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log(`   Role: ${ROLES.ADMIN}`);
    console.log('\n⚠️  Please change the admin password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin user:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace available');
    process.exit(1);
  }
}

// Run the seed function
seedAdmin();
