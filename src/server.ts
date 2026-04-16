import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import sequelize, { createDatabaseIfNotExists } from './db/connection';

const PORT = process.env.PORT || 3000;

const start = async () => {
  try {
    await createDatabaseIfNotExists();
    await sequelize.authenticate();
    console.log('Database connection established');

    await sequelize.sync({ alter: true });
    console.log('Models synced');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();
