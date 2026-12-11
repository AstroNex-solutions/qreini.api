const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DesignCustomization = sequelize.define('DesignCustomization', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  designId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'CustomerDesigns',
      key: 'id',
    },
  },
  // Customization category
  category: {
    type: DataTypes.ENUM('fabric', 'color', 'texture', 'logo', 'text', 'graphic', 'print_technique', 'size', 'other'),
    allowNull: false,
  },
  // What was customized (zone ID, element ID, etc.)
  targetId: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Zone ID, printable area ID, or element ID',
  },
  // Previous value
  previousValue: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  // New value
  newValue: {
    type: DataTypes.JSON,
    allowNull: false,
  },
  // Price impact of this customization
  priceImpact: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  // User who made the change
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
}, {
  timestamps: true,
  tableName: 'DesignCustomizations',
});

module.exports = DesignCustomization;