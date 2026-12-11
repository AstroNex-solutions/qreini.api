const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FabricColor = sequelize.define('FabricColor', {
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
  hexCode: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fabricTypeId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'FabricTypes',
      key: 'id',
    },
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
  tableName: 'FabricColors',
});

module.exports = FabricColor;
