import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db/connection';
import User from './User';

interface UsageRecordAttributes {
  id: number;
  userId: number;
  action: string;
  usedUnits: number;
  createdAt: Date;
}

interface UsageRecordCreationAttributes
  extends Optional<UsageRecordAttributes, 'id' | 'createdAt'> {}

class UsageRecord
  extends Model<UsageRecordAttributes, UsageRecordCreationAttributes>
  implements UsageRecordAttributes
{
  public id!: number;
  public userId!: number;
  public action!: string;
  public usedUnits!: number;
  public createdAt!: Date;
}

UsageRecord.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    action: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    usedUnits: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'usage_records',
    timestamps: false,
  }
);

UsageRecord.belongsTo(User, { foreignKey: 'userId', as: 'user' });

export default UsageRecord;
