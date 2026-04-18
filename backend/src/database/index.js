const mongoose = require('mongoose');
const config = require('../config');
const logger = require('../common/logger');

const connectDB = async () => {
  try {
    await mongoose.connect(config.mongodb.uri, config.mongodb.options);
    logger.info('Connected to MongoDB');
  } catch (error) {
    logger.error('Could not connect to MongoDB', error);
    process.exit(1);
  }
};

module.exports = connectDB;
