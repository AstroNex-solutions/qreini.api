const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CustomerDesign = sequelize.define('CustomerDesign', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  templateId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'DesignTemplates',
      key: 'id',
    },
  },
  modelId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'ClothingModels',
      key: 'id',
    },
  },
  title: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  titleAr: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'draft',
  },
  isPublic: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  shareToken: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
  },
  designConfig: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
  },
}, {
  timestamps: true,
  tableName: 'CustomerDesigns',
});

module.exports = CustomerDesign;
