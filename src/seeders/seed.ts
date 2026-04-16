import dotenv from 'dotenv';
dotenv.config();

import sequelize, { createDatabaseIfNotExists } from '../db/connection';
import { User, Plan, Subscription, UsageRecord } from '../models';

const seed = async () => {
  await createDatabaseIfNotExists();
  await sequelize.authenticate();
  await sequelize.sync({ force: true });

  const plans = await Plan.bulkCreate([
    { name: 'Starter', monthlyQuota: 100, extraChargePerUnit: 0.5 },
    { name: 'Growth', monthlyQuota: 500, extraChargePerUnit: 0.3 },
    { name: 'Pro', monthlyQuota: 2000, extraChargePerUnit: 0.1 },
  ]);

  const users = await User.bulkCreate([
    { name: 'Rohit Sharma' },
    { name: 'Ananya Verma' },
    { name: 'Karan Mehta' },
    { name: 'Sneha Iyer' },
    { name: 'Dev Patel' },
  ]);

  const today = new Date();

  await Subscription.bulkCreate([
    { userId: users[0].id, planId: plans[0].id, startDate: today, isActive: true },
    { userId: users[1].id, planId: plans[1].id, startDate: today, isActive: true },
    { userId: users[2].id, planId: plans[2].id, startDate: today, isActive: true },
    { userId: users[3].id, planId: plans[0].id, startDate: today, isActive: true },
    { userId: users[4].id, planId: plans[1].id, startDate: today, isActive: true },
  ]);

  const now = new Date();
  const thisMonth = (day: number) =>
    new Date(now.getFullYear(), now.getMonth(), day);

  await UsageRecord.bulkCreate([
    { userId: users[0].id, action: 'api_call', usedUnits: 40, createdAt: thisMonth(2) },
    { userId: users[0].id, action: 'export', usedUnits: 30, createdAt: thisMonth(8) },
    { userId: users[0].id, action: 'api_call', usedUnits: 50, createdAt: thisMonth(14) },

    { userId: users[1].id, action: 'api_call', usedUnits: 200, createdAt: thisMonth(3) },
    { userId: users[1].id, action: 'report_gen', usedUnits: 150, createdAt: thisMonth(10) },

    { userId: users[2].id, action: 'api_call', usedUnits: 800, createdAt: thisMonth(5) },
    { userId: users[2].id, action: 'bulk_export', usedUnits: 1400, createdAt: thisMonth(12) },

    { userId: users[3].id, action: 'api_call', usedUnits: 60, createdAt: thisMonth(7) },

    { userId: users[4].id, action: 'api_call', usedUnits: 100, createdAt: thisMonth(1) },
    { userId: users[4].id, action: 'report_gen', usedUnits: 250, createdAt: thisMonth(9) },
    { userId: users[4].id, action: 'export', usedUnits: 180, createdAt: thisMonth(15) },
  ]);

  console.log('Seed completed');
  await sequelize.close();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
