const express = require('express');
const router = express.Router();

const ctrlMain = require('../controllers/main');
const travelRouter = require('./travel');

router.get('/', ctrlMain.index);
router.use('/travel', travelRouter);

// Enhancement 1: explicit routes for all top-nav destinations.
router.get('/rooms', ctrlMain.rooms);
router.get('/meals', ctrlMain.meals);
router.get('/news', ctrlMain.news);
router.get('/about', ctrlMain.about);
router.get('/contact', ctrlMain.contact);

// Enhancement 1: preserve legacy template links used by static HTML pages.
router.get('/index.html', (req, res) => res.redirect('/'));
router.get('/travel.html', (req, res) => res.redirect('/travel'));
router.get('/rooms.html', (req, res) => res.redirect('/rooms'));
router.get('/meals.html', (req, res) => res.redirect('/meals'));
router.get('/news.html', (req, res) => res.redirect('/news'));
router.get('/about.html', (req, res) => res.redirect('/about'));
router.get('/contact.html', (req, res) => res.redirect('/contact'));

module.exports = router;
