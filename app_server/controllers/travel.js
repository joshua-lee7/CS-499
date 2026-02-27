// app_server/controllers/travel.js
const axios = require('axios');

const apiOptions = {
  server: 'http://localhost:3000'
};

const renderTravelList = (req, res, trips) => {
  res.render('travel', {
    title: 'Travlr Getaways',
    trips
  });
};

const travel = async (req, res) => {
  try {
    const response = await axios.get(`${apiOptions.server}/api/trips`);
    renderTravelList(req, res, response.data);
  } catch (err) {
    console.error(err);
    res.render('error', { message: 'Error getting trips', error: err });
  }
};

module.exports = {
  travel
};
