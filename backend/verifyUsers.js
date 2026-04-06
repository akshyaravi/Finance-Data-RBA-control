const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const verifyUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const admin = await User.findOne({ email: 'admin@gmail.com' }).select('+password');
    console.log('Admin match:', admin ? await admin.matchPassword('pass123') : 'Not found');

    const analyst = await User.findOne({ email: 'analyst@gmail.com' }).select('+password');
    if (!analyst) {
      console.log('Analyst user NOT found');
    } else {
      console.log('Analyst found:', analyst.email);
      console.log('Role:', analyst.role);
      const isMatch = await analyst.matchPassword('pass123');
      console.log('Analyst password match:', isMatch);
    }
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

verifyUsers();
