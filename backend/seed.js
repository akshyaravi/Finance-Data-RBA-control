const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const seedUsers = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Connected...');

  const User = require('./models/User');

  const users = [
    { name: 'Admin User',   email: 'admin@gmail.com',   password: 'pass123', role: 'ADMIN',   isActive: true },
    { name: 'Analyst User', email: 'analyst@gmail.com', password: 'pass123', role: 'ANALYST', isActive: true },
  ];

  for (const userData of users) {
    await User.deleteOne({ email: userData.email });
    await User.create(userData); // pre-save hook hashes the password
    console.log(`Created: ${userData.email} (${userData.role})`);
  }

  console.log('Seeding complete!');
  process.exit(0);
};

seedUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});
