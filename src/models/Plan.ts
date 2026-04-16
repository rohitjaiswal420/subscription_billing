import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../db/connection';

interface PlanAttributes {
  id: number;
  name: string;
  monthlyQuota: number;
  extraChargePerUnit: number;
}

interface PlanCreationAttributes extends Optional<PlanAttributes, 'id'> {}

class Plan extends Model<PlanAttributes, PlanCreationAttributes> implements PlanAttributes {
  public id!: number;
  public name!: string;
  public monthlyQuota!: number;
  public extraChargePerUnit!: number;
}

Plan.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    monthlyQuota: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    extraChargePerUnit: {
      type: DataTypes.DECIMAL(10, 4),
      allowNull: false,
    },
  },
  {
    sequelize,
    tableName: 'plans',
    timestamps: false,
  }
);

export default Plan;
