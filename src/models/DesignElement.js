const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DesignElement = sequelize.define('DesignElement', {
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
  type: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  positionX: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  positionY: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  width: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 100,
  },
  height: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 100,
  },
  rotation: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  color: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fontFamily: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fontSize: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  printTechniqueId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  layerOrder: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  config: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: {},
  },
}, {
  timestamps: true,
  tableName: 'DesignElements',
});

module.exports = DesignElement;