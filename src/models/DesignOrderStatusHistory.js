const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DesignOrderStatusHistory = sequelize.define('DesignOrderStatusHistory', {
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
  orderItemId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'CustomDesignOrderItems',
      key: 'id',
    },
  },
  // Previous status
  fromStatus: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  // New status
  toStatus: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  // Who changed the status
  changedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  // Change reason/notes
  reason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Metadata (e.g., auto-transition, manual, system)
  changeSource: {
    type: DataTypes.ENUM('manual', 'auto', 'system', 'customer_action', 'payment_received', 'production_complete'),
    defaultValue: 'manual',
  },
  // Additional data
  metadata: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
  },
}, {
  timestamps: true,
  tableName: 'DesignOrderStatusHistory',
});

module.exports = DesignOrderStatusHistory;