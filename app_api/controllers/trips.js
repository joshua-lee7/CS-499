const mongoose = require('mongoose');
const Trip = mongoose.model('trips');

function buildTripPayload(body = {}) {
  const toText = (value) => String(value ?? '').trim();
  const parsePrice = (value) => {
    const numeric = Number.parseFloat(String(value ?? '').replace(/[^0-9.-]/g, ''));
    return Number.isFinite(numeric) ? numeric : Number.NaN;
  };
  const parseStart = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  return {
    code: toText(body.code).toUpperCase(),
    name: toText(body.name),
    length: toText(body.length),
    start: parseStart(body.start),
    resort: toText(body.resort),
    perPerson: parsePrice(body.perPerson),
    image: toText(body.image),
    description: toText(body.description)
  };
}

function validateTripPayload(payload) {
  const requiredTextFields = ['code', 'name', 'length', 'resort', 'image', 'description'];
  for (const field of requiredTextFields) {
    if (!payload[field]) {
      return `${field} is required`;
    }
  }
  if (!payload.start) return 'start must be a valid date';
  if (!Number.isFinite(payload.perPerson)) return 'perPerson must be a valid number';
  return '';
}

function sendDbError(res, err) {
  if (err && err.code === 11000) {
    return res.status(409).json({ message: 'Trip code already exists' });
  }
  if (err && err.name === 'ValidationError') {
    return res.status(400).json({ message: 'Validation failed', details: err.message });
  }
  return res.status(500).json({ message: 'Database operation failed' });
}

// GET /api/trips
const tripsList = async (req, res) => {
  try {
    const trips = await Trip.find().exec();
    res.status(200).json(trips);
  } catch (err) {
    sendDbError(res, err);
  }
};

// GET /api/trips/:tripCode
const tripsFindByCode = async (req, res) => {
  const tripCode = String(req.params.tripCode || '').toUpperCase().trim();
  try {
    const trip = await Trip.findOne({ code: tripCode }).exec();
    if (!trip) return res.status(404).json({ message: 'tripCode not found' });
    res.status(200).json(trip);
  } catch (err) {
    sendDbError(res, err);
  }
};

// POST /api/trips
const tripsAddTrip = async (req, res) => {
  const payload = buildTripPayload(req.body);
  const validationError = validateTripPayload(payload);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const trip = await Trip.create(payload);
    res.status(201).json(trip);
  } catch (err) {
    return sendDbError(res, err);
  }
};

// PUT /api/trips/:tripCode
const tripsUpdateTrip = async (req, res) => {
  const tripCode = String(req.params.tripCode || '').toUpperCase().trim();
  const payload = buildTripPayload(req.body);
  const validationError = validateTripPayload(payload);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const trip = await Trip.findOne({ code: tripCode }).exec();
    if (!trip) return res.status(404).json({ message: 'tripCode not found' });

    // Keep identifier stable: update details but not trip code.
    trip.name = payload.name;
    trip.length = payload.length;
    trip.start = payload.start;
    trip.resort = payload.resort;
    trip.perPerson = payload.perPerson;
    trip.image = payload.image;
    trip.description = payload.description;

    const updated = await trip.save();
    res.status(200).json(updated);
  } catch (err) {
    return sendDbError(res, err);
  }
};

// DELETE /api/trips/:tripCode
const tripsDeleteTrip = async (req, res) => {
  const tripCode = String(req.params.tripCode || '').toUpperCase().trim();
  try {
    const result = await Trip.deleteOne({ code: tripCode }).exec();
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'tripCode not found' });
    }
    res.status(204).send();
  } catch (err) {
    return sendDbError(res, err);
  }
};

module.exports = {
  tripsList,
  tripsFindByCode,
  tripsAddTrip,
  tripsUpdateTrip,
  tripsDeleteTrip
};
