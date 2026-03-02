const mongoose = require('mongoose');

const dbURI = process.env.DB_URI || 'mongodb://127.0.0.1:27017/travlr';

mongoose.connect(dbURI, {
  serverSelectionTimeoutMS: 5000
});

mongoose.connection.on('connected', () => {
  console.log(`Mongoose connected to ${dbURI}`);
});

mongoose.connection.on('error', err => {
  console.log('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

// Close database connection cleanly on app termination.
const gracefulShutdown = (msg, cb) => {
  mongoose.connection.close(() => {
    console.log(`Mongoose disconnected through ${msg}`);
    cb();
  });
};

process.once('SIGINT', () => {
  gracefulShutdown('app termination', () => process.exit(0));
});

// Load schemas
require('./travel');
require('./users');
