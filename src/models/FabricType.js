const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FabricType = sequelize.define('FabricType', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  nameAr: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  descriptionAr: {
    type: DataTypes.TEXT,
  },
  basePrice: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  iconName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  image: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  timestamps: true,
  tableName: 'FabricTypes',
});

module.exports = FabricType;