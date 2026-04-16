import { Request, Response, NextFunction } from 'express';
import { fn, col, Op } from 'sequelize';
import { UsageRecord, Subscription, Plan, User } from '../models';

export const getUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const users = await User.findAll();

    res.status(200).json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
};

export const recordUsage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId, action, usedUnits } = req.body;

    if (!userId || !action || usedUnits === undefined) {
      res.status(400).json({
        success: false,
        message: 'userId, action and usedUnits are required',
      });
      return;
    }

    if (typeof usedUnits !== 'number' || usedUnits < 1) {
      res.status(400).json({
        success: false,
        message: 'usedUnits must be a positive integer',
      });
      return;
    }

    const user = await User.findByPk(userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const record = await UsageRecord.create({ userId, action, usedUnits });

    res.status(201).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

export const getCurrentUsage = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawId = req.params.id;
    const userId = parseInt(Array.isArray(rawId) ? rawId[0] : rawId, 10);

    if (isNaN(userId)) {
      res.status(400).json({ success: false, message: 'Invalid user id' });
      return;
    }

    const user = await User.findByPk(userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const subscription = await Subscription.findOne({
      where: { userId, isActive: true },
      include: [{ model: Plan, as: 'plan' }],
    });

    if (!subscription) {
      res.status(404).json({ success: false, message: 'No active subscription found for this user' });
      return;
    }

    const plan = subscription.get('plan') as Plan;

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const result = await UsageRecord.findOne({
      where: {
        userId,
        createdAt: { [Op.gte]: monthStart, [Op.lt]: monthEnd },
      },
      attributes: [[fn('SUM', col('usedUnits')), 'totalUsed']],
      raw: true,
    }) as unknown as { totalUsed: string | null };

    const totalUsed = parseInt(result?.totalUsed ?? '0', 10) || 0;
    const remaining = Math.max(plan.monthlyQuota - totalUsed, 0);

    res.status(200).json({
      success: true,
      data: {
        userId,
        userName: user.name,
        totalUsed,
        remaining,
        plan: {
          id: plan.id,
          name: plan.name,
          monthlyQuota: plan.monthlyQuota,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getBillingSummary = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawId2 = req.params.id;
    const userId = parseInt(Array.isArray(rawId2) ? rawId2[0] : rawId2, 10);

    if (isNaN(userId)) {
      res.status(400).json({ success: false, message: 'Invalid user id' });
      return;
    }

    const user = await User.findByPk(userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const subscription = await Subscription.findOne({
      where: { userId, isActive: true },
      include: [{ model: Plan, as: 'plan' }],
    });

    if (!subscription) {
      res.status(404).json({ success: false, message: 'No active subscription found for this user' });
      return;
    }

    const plan = subscription.get('plan') as Plan;

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const result = await UsageRecord.findOne({
      where: {
        userId,
        createdAt: { [Op.gte]: monthStart, [Op.lt]: monthEnd },
      },
      attributes: [[fn('SUM', col('usedUnits')), 'totalUsed']],
      raw: true,
    }) as unknown as { totalUsed: string | null };

    const totalUsed = parseInt(result?.totalUsed ?? '0', 10) || 0;
    const quota = plan.monthlyQuota;
    const extraUnits = totalUsed > quota ? totalUsed - quota : 0;
    const extraChargePerUnit = parseFloat(plan.extraChargePerUnit as unknown as string);
    const extraCharges = parseFloat((extraUnits * extraChargePerUnit).toFixed(2));

    res.status(200).json({
      success: true,
      data: {
        userId,
        userName: user.name,
        billingPeriod: {
          from: monthStart.toISOString().split('T')[0],
          to: new Date(monthEnd.getTime() - 1).toISOString().split('T')[0],
        },
        totalUsed,
        planQuota: quota,
        extraUnits,
        extraCharges,
        plan: {
          id: plan.id,
          name: plan.name,
          monthlyQuota: plan.monthlyQuota,
          extraChargePerUnit: extraChargePerUnit,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
