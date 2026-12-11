const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CustomDesignOrder = sequelize.define('CustomDesignOrder', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  orderNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  assignedTo: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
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
  status: {
    type: DataTypes.STRING,
    defaultValue: 'submitted',
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  taxAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  shippingAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  discountAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  productionNotes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  estimatedCompletionDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  actualCompletionDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  rejectionReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'CustomDesignOrders',
});

module.exports = CustomDesignOrder;
