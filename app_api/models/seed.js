const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

require('./db');
require('./travel');

const Trip = mongoose.model('trips');
const tripsPath = path.join(__dirname, '..', '..', 'data', 'trips.json');

function readSeedTrips() {
  if (!fs.existsSync(tripsPath)) {
    throw new Error(`Seed file not found at ${tripsPath}`);
  }
  const raw = fs.readFileSync(tripsPath, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error('Seed file must contain an array of trips');
  }
  return parsed;
}

function normalizeSeedTrip(trip) {
  const perPerson = Number.parseFloat(String(trip.perPerson ?? '').replace(/[^0-9.-]/g, ''));
  return {
    ...trip,
    code: String(trip.code || '').trim().toUpperCase(),
    perPerson: Number.isFinite(perPerson) ? perPerson : 0
  };
}

async function seedDB() {
  const seedTrips = readSeedTrips().map(normalizeSeedTrip);
  await Trip.deleteMany({});
  await Trip.insertMany(seedTrips, { ordered: true });
  return seedTrips.length;
}

seedDB()
  .then(async (count) => {
    console.log(`Seeded ${count} trips`);
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (err) => {
    console.error('Seed failed:', err);
    await mongoose.connection.close();
    process.exit(1);
  });
