const mongoose = require('mongoose');

const connectDatabase = async mongoUri => {
  await mongoose.connect(mongoUri, {
    autoIndex: true,
  });
};

module.exports = connectDatabase;