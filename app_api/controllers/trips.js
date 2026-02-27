const mongoose = require('mongoose');
const Trip = mongoose.model('trips');

// GET /api/trips
const tripsList = async (req, res) => {
  try {
    const trips = await Trip.find().exec();
    res.status(200).json(trips);
  } catch (err) {
    res.status(500).json(err);
  }
};

// GET /api/trips/:tripCode
const tripsFindByCode = async (req, res) => {
  const tripCode = req.params.tripCode;
  try {
    const trip = await Trip.findOne({ code: tripCode }).exec();
    if (!trip) return res.status(404).json({ message: 'tripCode not found' });
    res.status(200).json(trip);
  } catch (err) {
    res.status(500).json(err);
  }
};

// POST /api/trips
const tripsAddTrip = async (req, res) => {
  try {
    const trip = await Trip.create({
      code: req.body.code,
      name: req.body.name,
      length: req.body.length,
      start: req.body.start,
      resort: req.body.resort,
      perPerson: req.body.perPerson,
      image: req.body.image,
      description: req.body.description
    });
    res.status(201).json(trip);
  } catch (err) {
    res.status(400).json(err);
  }
};

// PUT /api/trips/:tripCode
const tripsUpdateTrip = async (req, res) => {
  const tripCode = req.params.tripCode;
  try {
    const trip = await Trip.findOne({ code: tripCode }).exec();
    if (!trip) return res.status(404).json({ message: 'tripCode not found' });

    trip.name = req.body.name;
    trip.length = req.body.length;
    trip.start = req.body.start;
    trip.resort = req.body.resort;
    trip.perPerson = req.body.perPerson;
    trip.image = req.body.image;
    trip.description = req.body.description;

    const updated = await trip.save();
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json(err);
  }
};

// DELETE /api/trips/:tripCode
const tripsDeleteTrip = async (req, res) => {
  const tripCode = req.params.tripCode;
  try {
    const result = await Trip.deleteOne({ code: tripCode }).exec();
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'tripCode not found' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(400).json(err);
  }
};

module.exports = {
  tripsList,
  tripsFindByCode,
  tripsAddTrip,
  tripsUpdateTrip,
  tripsDeleteTrip
};
