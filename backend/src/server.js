const app = require('./app');
const env = require('./config/env');
const connectDatabase = require('./config/db');

const startServer = async () => {
  await connectDatabase(env.mongoUri);

  app.listen(env.port, () => {
    console.log(`Backend API running on http://localhost:${env.port}`);
  });
};

startServer().catch(error => {
  console.error('Failed to start backend', error);
  process.exit(1);
});