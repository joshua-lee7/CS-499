const path = require('path');

const publicPath = (...segments) =>
  path.join(__dirname, '..', '..', 'public', ...segments);

const index = (req, res) => {
  res.render('index', { title: 'Home' });
};

// Enhancement 1: route the top-nav pages through explicit server endpoints.
const rooms = (req, res) => res.sendFile(publicPath('rooms.html'));
const meals = (req, res) => res.sendFile(publicPath('meals.html'));
const news = (req, res) => res.sendFile(publicPath('news.html'));
const about = (req, res) => res.sendFile(publicPath('about.html'));
const contact = (req, res) => res.sendFile(publicPath('contact.html'));

module.exports = {
  index,
  rooms,
  meals,
  news,
  about,
  contact
};
