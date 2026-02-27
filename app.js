// app.js
const path = require('path');
const express = require('express');
const hbs = require('hbs');

// connect DB
require('./app_api/models/db');

// routes
const routes = require('./app_server/routes/index');
const apiRoutes = require('./app_api/routes/index');

const app = express();

// body parsing MUST come after app is defined
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// view engine
app.set('views', path.join(__dirname, 'app_server', 'views'));
app.set('view engine', 'hbs');

hbs.registerPartials(path.join(__dirname, 'app_server', 'views', 'partials'));

// static
app.use(express.static(path.join(__dirname, 'public')));

// routes
app.use('/', routes);
app.use('/api', apiRoutes);

module.exports = app;
