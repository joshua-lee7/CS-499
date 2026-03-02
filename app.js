const path = require('path');
const createError = require('http-errors');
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

// Enhancement 1: centralized 404 handling for unmatched routes.
app.use((req, res, next) => {
  next(createError(404, `Not Found: ${req.originalUrl}`));
});

// Enhancement 1: single error responder keeps failures consistent.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (req.originalUrl.startsWith('/api')) {
    return res.status(status).json({
      message: err.message || 'Server error'
    });
  }
  res.status(status);
  return res.render('error', {
    message: err.message || 'Server error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

module.exports = app;
