const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CustomDesignOrderItem = sequelize.define('CustomDesignOrderItem', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'CustomDesignOrders',
      key: 'id',
    },
  },
  designId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'CustomerDesigns',
      key: 'id',
    },
  },
  modelId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'ClothingModels',
      key: 'id',
    },
  },
  // Item details
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  // Configuration snapshot at time of order
  designConfigSnapshot: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {},
  },
  // Fabric selections
  fabricSelections: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
  },
  // Design elements
  designElements: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
  },
  // Size
  size: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  // Quantity
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  // Pricing breakdown
  basePrice: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  fabricCost: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  customizationCost: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  printCost: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  sizeModifier: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  unitPrice: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  totalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  // Production status per item
  productionStatus: {
    type: DataTypes.ENUM('pending', 'cutting', 'printing', 'sewing', 'finishing', 'quality_check', 'packed', 'shipped'),
    defaultValue: 'pending',
  },
  // Assigned production user
  assignedTo: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  productionNotes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'CustomDesignOrderItems',
});

module.exports = CustomDesignOrderItem;