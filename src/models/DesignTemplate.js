const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DesignTemplate = sequelize.define('DesignTemplate', {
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
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'ClothingCategories',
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
  thumbnailUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  previewData: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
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
  tableName: 'DesignTemplates',
});

module.exports = DesignTemplate;
