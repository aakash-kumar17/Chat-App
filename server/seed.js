import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';

dotenv.config();

const seedUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    // Clear existing users (optional - remove this if you want to keep existing users)
    // await User.deleteMany({});
    // console.log('Cleared existing users');

    // Hash passwords
    const password1 = await bcryptjs.hash('password123', 10);
    const password2 = await bcryptjs.hash('password123', 10);

    // Create test users
    const user1 = new User({
      username: 'alice',
      email: 'alice@test.com',
      password: password1,
      isOnline: false
    });

    const user2 = new User({
      username: 'bob',
      email: 'bob@test.com',
      password: password2,
      isOnline: false
    });

    // Save users
    await user1.save();
    console.log('✅ User 1 created:');
    console.log('   Username: alice');
    console.log('   Email: alice@test.com');
    console.log('   Password: password123');

    await user2.save();
    console.log('\n✅ User 2 created:');
    console.log('   Username: bob');
    console.log('   Email: bob@test.com');
    console.log('   Password: password123');

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📝 Test these credentials in your chat app:');
    console.log('Open 2 browser windows or incognito tabs:');
    console.log('  Window 1 - Login as alice / alice@test.com / password123');
    console.log('  Window 2 - Login as bob / bob@test.com / password123');
    console.log('\nThen send messages between them!');

    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    mongoose.connection.close();
    process.exit(1);
  }
};

seedUsers();
