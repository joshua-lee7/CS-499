const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    index: true,
    uppercase: true,
    trim: true,
    minlength: 6,
    maxlength: 20,
    match: /^[A-Z0-9]+$/
  },
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2
  },
  length: {
    type: String,
    required: true,
    trim: true
  },
  start: {
    type: Date,
    required: true
  },
  resort: {
    type: String,
    required: true,
    trim: true
  },
  perPerson: {
    type: Number,
    required: true,
    min: 0
  },
  image: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 3
  }
}, {
  timestamps: true
});

// collection name "trips"
mongoose.model('trips', tripSchema);
