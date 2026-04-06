const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount must be a positive number'],
    },
    type: {
      type: String,
      required: [true, 'Transaction type is required (INCOME or EXPENSE)'],
      enum: {
        values: ['INCOME', 'EXPENSE'],
        message: '{VALUE} is not a valid transaction type',
      },
    },
    category: {
      type: String,
      required: [true, 'Please add a category'],
    },
    date: {
      type: Date,
      required: [true, 'Please add a valid date'],
      default: Date.now,
    },
    note: {
      type: String,
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
recordSchema.index({ user: 1, isDeleted: 1, date: -1 });
recordSchema.index({ date: -1 });
recordSchema.index({ type: 1 });
recordSchema.index({ category: 1 });


module.exports = mongoose.model('Record', recordSchema);
