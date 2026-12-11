const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClothingModel = sequelize.define('ClothingModel', {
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
    allowNull: false,
    references: {
      model: 'ClothingCategories',
      key: 'id',
    },
  },
  modelFileUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'GLB/GLTF file URL for 3D model',
  },
  modelFileLocalPath: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Local file path if stored on server',
  },
  thumbnailUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  proceduralType: {
    type: DataTypes.ENUM('shirt', 'hoodie', 'jacket', 'pants', 'hat', 'sports'),
    allowNull: true,
    comment: 'Type of procedural model if not using GLB',
  },
  basePrice: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  customizationConfig: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    comment: 'JSON config for customizable areas, materials, etc.',
  },
  fabricZones: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: 'Array of fabric zone definitions {id, name, nameAr, meshName, defaultFabricId}',
  },
  printableAreas: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: 'Array of printable area definitions {id, name, nameAr, meshName, maxWidth, maxHeight, position}',
  },
  availableSizes: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  },
  sizePriceModifiers: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  sortOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  timestamps: true,
  tableName: 'ClothingModels',
});

module.exports = ClothingModel;