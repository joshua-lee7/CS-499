// app_server/routes/index.js
const express = require('express');
const router = express.Router();

const ctrlMain = require('../controllers/main');
const travelRouter = require('./travel');   

router.get('/', ctrlMain.index);
router.use('/travel', travelRouter);       

module.exports = router;
