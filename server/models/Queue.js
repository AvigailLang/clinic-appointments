const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['Family', 'Womens', 'Children'],
  },
  queueDate: {
    type: Date,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: [20, 'The price must be at least 20'],
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
});

// Appointments are scheduled by the minute, so seconds are dropped before saving
queueSchema.pre('validate', function () {
  if (this.isModified('queueDate') && this.queueDate) {
    const date = new Date(this.queueDate);
    date.setSeconds(0, 0);
    this.queueDate = date;
  }
});

// Blocks duplicates even when two requests arrive at the same moment
queueSchema.index({ type: 1, queueDate: 1 }, { unique: true });

module.exports = mongoose.model('Queue', queueSchema);
