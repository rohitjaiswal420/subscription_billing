# Subscription Usage & Billing System

A REST API built with Express, TypeScript, Sequelize ORM and MySQL.

## Tech Stack

- Node.js + TypeScript
- Express.js
- MySQL
- Sequelize ORM

## Project Structure

```
src/
  app.ts               - Express app setup
  server.ts            - Entry point, DB connect + sync
  db/
    connection.ts      - Sequelize instance
  models/
    User.ts
    Plan.ts
    Subscription.ts
    UsageRecord.ts
    index.ts
  controllers/
    usageController.ts
  routes/
    usageRoutes.ts
  middlewares/
    errorHandler.ts
  seeders/
    seed.ts
```

