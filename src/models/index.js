const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

// Existing models
const Product = require('./Product');
const Customer = require('./Customer');
const Order = require('./Order');
const User = require('./User');
const Offer = require('./Offer');
const Design = require('./Design');
const Notification = require('./Notification');
const Conversation = require('./Conversation');
const Message = require('./Message');
const Setting = require('./Setting');
const Sample = require('./Sample');
const Category = require('./Category');
const B2BRequest = require('./B2BRequest');
const Partner = require('./Partner');
const Testimonial = require('./Testimonial');

// New 3D Fashion Studio models
const ClothingCategory = require('./ClothingCategory');
const ClothingModel = require('./ClothingModel');
const FabricType = require('./FabricType');
const FabricColor = require('./FabricColor');
const FabricTexture = require('./FabricTexture');
const DesignTemplate = require('./DesignTemplate');
const CustomerDesign = require('./CustomerDesign');
const DesignElement = require('./DesignElement');
const DesignCustomization = require('./DesignCustomization');
const CustomDesignOrder = require('./CustomDesignOrder');
const CustomDesignOrderItem = require('./CustomDesignOrderItem');
const DesignFile = require('./DesignFile');
const PricingRule = require('./PricingRule');
const DesignOrderStatusHistory = require('./DesignOrderStatusHistory');

// Define OrderItem (existing)
const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  priceAtPurchase: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  }
});

// ==================== EXISTING RELATIONSHIPS ====================

// Product <-> Sample
Product.hasMany(Sample, { foreignKey: 'productId' });
Sample.belongsTo(Product, { foreignKey: 'productId' });

// Customer <-> Order
Customer.hasMany(Order, { foreignKey: 'customerId' });
Order.belongsTo(Customer, { foreignKey: 'customerId' });

// Order <-> Product (Many-to-Many via OrderItem)
Order.belongsToMany(Product, { through: OrderItem });
Product.belongsToMany(Order, { through: OrderItem });

// Conversation <-> Message
Conversation.hasMany(Message, { foreignKey: 'conversationId' });
Message.belongsTo(Conversation, { foreignKey: 'conversationId' });

// ==================== NEW 3D FASHION STUDIO RELATIONSHIPS ====================

// ClothingCategory <-> ClothingModel (One-to-Many)
ClothingCategory.hasMany(ClothingModel, { foreignKey: 'categoryId', as: 'models' });
ClothingModel.belongsTo(ClothingCategory, { foreignKey: 'categoryId', as: 'category' });

// ClothingModel <-> FabricZone (via JSON, no direct relationship)

// FabricType <-> FabricTexture (One-to-Many)
FabricType.hasMany(FabricTexture, { foreignKey: 'fabricTypeId', as: 'textures' });
FabricTexture.belongsTo(FabricType, { foreignKey: 'fabricTypeId', as: 'fabricType' });

// FabricColor <-> FabricTexture (One-to-Many)
FabricColor.hasMany(FabricTexture, { foreignKey: 'fabricColorId', as: 'textures' });
FabricTexture.belongsTo(FabricColor, { foreignKey: 'fabricColorId', as: 'fabricColor' });

// FabricType <-> FabricColor (One-to-Many, via fabricColorId on FabricColor)
FabricType.hasMany(FabricColor, { foreignKey: 'fabricTypeId', as: 'colors' });
FabricColor.belongsTo(FabricType, { foreignKey: 'fabricTypeId', as: 'fabricType' });

// DesignTemplate relationships
ClothingCategory.hasMany(DesignTemplate, { foreignKey: 'categoryId', as: 'templates' });
DesignTemplate.belongsTo(ClothingCategory, { foreignKey: 'categoryId', as: 'category' });

ClothingModel.hasMany(DesignTemplate, { foreignKey: 'modelId', as: 'templates' });
DesignTemplate.belongsTo(ClothingModel, { foreignKey: 'modelId', as: 'model' });

// CustomerDesign relationships
User.hasMany(CustomerDesign, { foreignKey: 'userId', as: 'designs' });
CustomerDesign.belongsTo(User, { foreignKey: 'userId', as: 'user' });

DesignTemplate.hasMany(CustomerDesign, { foreignKey: 'templateId', as: 'customDesigns' });
CustomerDesign.belongsTo(DesignTemplate, { foreignKey: 'templateId', as: 'template' });

ClothingModel.hasMany(CustomerDesign, { foreignKey: 'modelId', as: 'customerDesigns' });
CustomerDesign.belongsTo(ClothingModel, { foreignKey: 'modelId', as: 'model' });

// DesignElement relationships
CustomerDesign.hasMany(DesignElement, { foreignKey: 'designId', as: 'elements' });
DesignElement.belongsTo(CustomerDesign, { foreignKey: 'designId', as: 'design' });

// DesignCustomization relationships
CustomerDesign.hasMany(DesignCustomization, { foreignKey: 'designId', as: 'customizations' });
DesignCustomization.belongsTo(CustomerDesign, { foreignKey: 'designId', as: 'design' });

User.hasMany(DesignCustomization, { foreignKey: 'userId', as: 'customizations' });
DesignCustomization.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// CustomDesignOrder relationships
User.hasMany(CustomDesignOrder, { foreignKey: 'userId', as: 'orders' });
CustomDesignOrder.belongsTo(User, { foreignKey: 'userId', as: 'user' });

CustomerDesign.hasMany(CustomDesignOrder, { foreignKey: 'designId', as: 'orders' });
CustomDesignOrder.belongsTo(CustomerDesign, { foreignKey: 'designId', as: 'design' });

User.hasMany(CustomDesignOrder, { foreignKey: 'assignedTo', as: 'assignedOrders' });
CustomDesignOrder.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignee' });

// CustomDesignOrderItem relationships
CustomDesignOrder.hasMany(CustomDesignOrderItem, { foreignKey: 'orderId', as: 'items' });
CustomDesignOrderItem.belongsTo(CustomDesignOrder, { foreignKey: 'orderId', as: 'order' });

CustomerDesign.hasMany(CustomDesignOrderItem, { foreignKey: 'designId', as: 'orderItems' });
CustomDesignOrderItem.belongsTo(CustomerDesign, { foreignKey: 'designId', as: 'design' });

ClothingModel.hasMany(CustomDesignOrderItem, { foreignKey: 'modelId', as: 'orderItems' });
CustomDesignOrderItem.belongsTo(ClothingModel, { foreignKey: 'modelId', as: 'model' });

User.hasMany(CustomDesignOrderItem, { foreignKey: 'assignedTo', as: 'assignedItems' });
CustomDesignOrderItem.belongsTo(User, { foreignKey: 'assignedTo', as: 'assignee' });

// DesignFile relationships
CustomerDesign.hasMany(DesignFile, { foreignKey: 'designId', as: 'files' });
DesignFile.belongsTo(CustomerDesign, { foreignKey: 'designId', as: 'design' });

CustomDesignOrder.hasMany(DesignFile, { foreignKey: 'orderId', as: 'files' });
DesignFile.belongsTo(CustomDesignOrder, { foreignKey: 'orderId', as: 'order' });

CustomDesignOrderItem.hasMany(DesignFile, { foreignKey: 'orderItemId', as: 'files' });
DesignFile.belongsTo(CustomDesignOrderItem, { foreignKey: 'orderItemId', as: 'orderItem' });

User.hasMany(DesignFile, { foreignKey: 'uploadedBy', as: 'uploadedFiles' });
DesignFile.belongsTo(User, { foreignKey: 'uploadedBy', as: 'uploader' });

// DesignOrderStatusHistory relationships
CustomDesignOrder.hasMany(DesignOrderStatusHistory, { foreignKey: 'orderId', as: 'statusHistory' });
DesignOrderStatusHistory.belongsTo(CustomDesignOrder, { foreignKey: 'orderId', as: 'order' });

CustomDesignOrderItem.hasMany(DesignOrderStatusHistory, { foreignKey: 'orderItemId', as: 'statusHistory' });
DesignOrderStatusHistory.belongsTo(CustomDesignOrderItem, { foreignKey: 'orderItemId', as: 'orderItem' });

User.hasMany(DesignOrderStatusHistory, { foreignKey: 'changedBy', as: 'statusChanges' });
DesignOrderStatusHistory.belongsTo(User, { foreignKey: 'changedBy', as: 'changer' });

// PricingRule relationships
User.hasMany(PricingRule, { foreignKey: 'specificCustomerId', as: 'specificPricingRules' });
PricingRule.belongsTo(User, { foreignKey: 'specificCustomerId', as: 'specificCustomer' });

module.exports = {
  sequelize,
  // Existing
  Product,
  Customer,
  Order,
  OrderItem,
  User,
  Offer,
  Design,
  Notification,
  Conversation,
  Message,
  Setting,
  Sample,
  Category,
  B2BRequest,
  Partner,
  Testimonial,
  // New 3D Fashion Studio
  ClothingCategory,
  ClothingModel,
  FabricType,
  FabricColor,
  FabricTexture,
  DesignTemplate,
  CustomerDesign,
  DesignElement,
  DesignCustomization,
  CustomDesignOrder,
  CustomDesignOrderItem,
  DesignFile,
  PricingRule,
  DesignOrderStatusHistory,
};