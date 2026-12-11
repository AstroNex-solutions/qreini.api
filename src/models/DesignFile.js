const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DesignFile = sequelize.define('DesignFile', {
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
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: true,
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
  uploadedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  fileType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  originalName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  filePath: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  fileUrl: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  mimeType: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  fileSize: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  storage: {
    type: DataTypes.STRING,
    defaultValue: 'local',
  },
}, {
  timestamps: true,
  tableName: 'DesignFiles',
});

module.exports = DesignFile;
