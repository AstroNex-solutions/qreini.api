const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PricingRule = sequelize.define('PricingRule', {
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
  // Rule type
  ruleType: {
    type: DataTypes.ENUM(
      'base_price',           // Base model price
      'fabric_price',         // Fabric cost per unit
      'fabric_color_price',   // Color surcharge
      'fabric_texture_price', // Texture surcharge
      'print_price',          // Print technique price
      'print_per_color',      // Per-color print cost
      'print_per_location',   // Per-location print cost
      'size_modifier',        // Size price modifier
      'quantity_discount',    // Volume discount
      'minimum_order',        // Minimum order fee
      'setup_fee',            // One-time setup fee
      'rush_order_fee',       // Expedited production fee
      'design_complexity',    // Based on element count/complexity
      'custom'
    ),
    allowNull: false,
  },
  // Conditions for when this rule applies
  conditions: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
    comment: 'JSON conditions {categoryId, modelId, fabricTypeId, printTechniqueId, quantityMin, quantityMax, size, etc.}',
  },
  // Calculation method
  calculationType: {
    type: DataTypes.ENUM('fixed', 'percentage', 'per_unit', 'per_sqm', 'tiered'),
    defaultValue: 'fixed',
  },
  // Value (amount or percentage)
  value: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  // For tiered pricing
  tiers: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: 'Array of {min, max, value, calculationType}',
  },
  // Priority (higher = applied first)
  priority: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  // Date range validity
  validFrom: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  validTo: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  // Applicable to
  appliesTo: {
    type: DataTypes.ENUM('all', 'retail', 'wholesale', 'b2b', 'specific_customer'),
    defaultValue: 'all',
  },
  specificCustomerId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  timestamps: true,
  tableName: 'PricingRules',
});

module.exports = PricingRule;