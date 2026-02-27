const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

require('./db');
require('./travel');

const Trip = mongoose.model('trips');
const tripsPath = path.join(__dirname, '..', '..', 'data', 'trips.json');
const trips = JSON.parse(fs.readFileSync(tripsPath, 'utf8'));

async function seedDB() {
  await Trip.deleteMany({});
  await Trip.insertMany(trips);
}

seedDB()
  .then(async () => {
    console.log(`Seeded ${trips.length} trips`);
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('Seed failed:', err);
    await mongoose.connection.close();
    process.exit(1);
  });
