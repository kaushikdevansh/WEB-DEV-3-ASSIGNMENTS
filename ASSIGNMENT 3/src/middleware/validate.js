const mongoose = require('mongoose');

exports.validateObjectId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400);
    return next(new Error('Invalid product ID'));
  }
  next();
};

exports.requireBody = (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    res.status(400);
    return next(new Error('Request body cannot be empty'));
  }
  next();
};

exports.validateStockChange = (req, res, next) => {
  const { change } = req.body || {};
  if (typeof change !== 'number' || !Number.isInteger(change) || change === 0) {
    res.status(400);
    return next(new Error('"change" must be a non-zero integer (positive = restock, negative = sale)'));
  }
  next();
};
