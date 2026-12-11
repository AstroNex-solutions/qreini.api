const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FabricTexture = sequelize.define('FabricTexture', {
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
  textureUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  priceModifier: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  fabricTypeId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'FabricTypes',
      key: 'id',
    },
  },
  fabricColorId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'FabricColors',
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
  tableName: 'FabricTextures',
});

module.exports = FabricTexture;
