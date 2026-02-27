// app_server/routes/index.js
const express = require('express');
const router = express.Router();

const ctrlMain = require('../controllers/main');
const travelRouter = require('./travel');   // 👈 add this line

router.get('/', ctrlMain.index);
router.use('/travel', travelRouter);        // now travelRouter is defined

module.exports = router;
