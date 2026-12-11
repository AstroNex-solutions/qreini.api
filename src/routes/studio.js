const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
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
  User,
} = require('../models');

const { authenticateToken, requireRole } = require('../middleware/auth');

// Create uploads directory if it doesn't exist
const uploadsDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer config for 3D model files
const modelStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const modelDir = path.join(uploadsDir, 'models');
    if (!fs.existsSync(modelDir)) {
      fs.mkdirSync(modelDir, { recursive: true });
    }
    cb(null, modelDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const modelFileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'model/gltf+json',
    'model/gltf-binary',
    'application/octet-stream',
    'text/plain',
  ];
  const allowedExts = ['.gltf', '.glb', '.obj', '.fbx'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedMimeTypes.includes(file.mimetype) || allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('نوع الملف غير مدعوم. يرجى رفع ملف 3D بصيغة (GLB, GLTF, OBJ, FBX)'), false);
  }
};

const uploadModel = multer({
  storage: modelStorage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: modelFileFilter,
});

// ==================== CLOTHING CATEGORIES ====================

router.get('/categories', async (req, res) => {
  try {
    const categories = await ClothingCategory.findAll({
      where: { isActive: true },
      order: [['sortOrder', 'ASC']],
      include: [{ model: ClothingModel, as: 'models', where: { isActive: true }, required: false }],
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/categories/all', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const categories = await ClothingCategory.findAll({
      order: [['sortOrder', 'ASC']],
      include: [{ model: ClothingModel, as: 'models', required: false }],
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/categories/:id', async (req, res) => {
  try {
    const category = await ClothingCategory.findByPk(req.params.id, {
      include: [{ model: ClothingModel, as: 'models', where: { isActive: true }, required: false }],
    });
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/categories', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const category = await ClothingCategory.create(req.body);
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/categories/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await ClothingCategory.update(req.body, { where: { id: req.params.id } });
    const category = await ClothingCategory.findByPk(req.params.id);
    res.json(category);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/categories/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await ClothingCategory.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CLOTHING MODELS ====================

router.get('/models', async (req, res) => {
  try {
    const where = { isActive: true };
    if (req.query.categoryId) where.categoryId = req.query.categoryId;

    const models = await ClothingModel.findAll({
      where,
      order: [['sortOrder', 'ASC']],
      include: [{ model: ClothingCategory, as: 'category' }],
    });
    res.json(models);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/models/all', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const models = await ClothingModel.findAll({
      order: [['sortOrder', 'ASC']],
      include: [{ model: ClothingCategory, as: 'category' }],
    });
    res.json(models);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/models/:id', async (req, res) => {
  try {
    const model = await ClothingModel.findByPk(req.params.id, {
      include: [{ model: ClothingCategory, as: 'category' }],
    });
    if (!model) return res.status(404).json({ error: 'Model not found' });
    res.json(model);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/models', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const model = await ClothingModel.create(req.body);
    res.status(201).json(model);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/models/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await ClothingModel.update(req.body, { where: { id: req.params.id } });
    const model = await ClothingModel.findByPk(req.params.id);
    res.json(model);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/models/:id/upload', authenticateToken, requireRole(['admin']), uploadModel.single('modelFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const model = await ClothingModel.findByPk(req.params.id);
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }

    const fileUrl = `/uploads/models/${req.file.filename}`;

    await model.update({
      modelFileLocalPath: fileUrl,
      modelFileUrl: fileUrl,
    });

    res.json({
      message: 'Model uploaded successfully',
      fileUrl,
      filename: req.file.filename,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/models/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const model = await ClothingModel.findByPk(req.params.id);
    if (model && model.modelFileLocalPath) {
      const filePath = path.resolve(__dirname, '../../', model.modelFileLocalPath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    await ClothingModel.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== FABRIC TYPES ====================

router.get('/fabrics', async (req, res) => {
  try {
    const fabrics = await FabricType.findAll({
      where: { isActive: true },
      order: [['sortOrder', 'ASC']],
      include: [
        { model: FabricTexture, as: 'textures', where: { isActive: true }, required: false },
        { model: FabricColor, as: 'colors', where: { isActive: true }, required: false },
      ],
    });
    res.json(fabrics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/fabrics/all', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const fabrics = await FabricType.findAll({
      order: [['sortOrder', 'ASC']],
      include: [
        { model: FabricTexture, as: 'textures', required: false },
        { model: FabricColor, as: 'colors', required: false },
      ],
    });
    res.json(fabrics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/fabrics/:id', async (req, res) => {
  try {
    const fabric = await FabricType.findByPk(req.params.id, {
      include: [
        { model: FabricTexture, as: 'textures', where: { isActive: true }, required: false },
        { model: FabricColor, as: 'colors', where: { isActive: true }, required: false },
      ],
    });
    if (!fabric) return res.status(404).json({ error: 'Fabric not found' });
    res.json(fabric);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/fabrics', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const fabric = await FabricType.create(req.body);
    res.status(201).json(fabric);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/fabrics/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await FabricType.update(req.body, { where: { id: req.params.id } });
    const fabric = await FabricType.findByPk(req.params.id);
    res.json(fabric);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/fabrics/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await FabricType.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== FABRIC COLORS ====================

router.get('/fabric-colors', async (req, res) => {
  try {
    const colors = await FabricColor.findAll({
      where: { isActive: true },
      order: [['sortOrder', 'ASC']],
    });
    res.json(colors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/fabric-colors', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const color = await FabricColor.create(req.body);
    res.status(201).json(color);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/fabric-colors/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await FabricColor.update(req.body, { where: { id: req.params.id } });
    const color = await FabricColor.findByPk(req.params.id);
    res.json(color);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/fabric-colors/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await FabricColor.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== FABRIC TEXTURES ====================

router.get('/fabric-textures', async (req, res) => {
  try {
    const where = { isActive: true };
    if (req.query.fabricTypeId) where.fabricTypeId = req.query.fabricTypeId;
    if (req.query.fabricColorId) where.fabricColorId = req.query.fabricColorId;

    const textures = await FabricTexture.findAll({
      where,
      order: [['sortOrder', 'ASC']],
      include: [
        { model: FabricType, as: 'fabricType' },
        { model: FabricColor, as: 'fabricColor' },
      ],
    });
    res.json(textures);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/fabric-textures', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const texture = await FabricTexture.create(req.body);
    res.status(201).json(texture);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/fabric-textures/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await FabricTexture.update(req.body, { where: { id: req.params.id } });
    const texture = await FabricTexture.findByPk(req.params.id);
    res.json(texture);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/fabric-textures/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await FabricTexture.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DESIGN TEMPLATES ====================

router.get('/templates', async (req, res) => {
  try {
    const where = { isActive: true };
    if (req.query.categoryId) where.categoryId = req.query.categoryId;
    if (req.query.modelId) where.modelId = req.query.modelId;

    const templates = await DesignTemplate.findAll({
      where,
      order: [['sortOrder', 'ASC']],
      include: [
        { model: ClothingCategory, as: 'category' },
        { model: ClothingModel, as: 'model' },
      ],
    });
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/templates/all', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const templates = await DesignTemplate.findAll({
      order: [['sortOrder', 'ASC']],
      include: [
        { model: ClothingCategory, as: 'category' },
        { model: ClothingModel, as: 'model' },
      ],
    });
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/templates/:id', async (req, res) => {
  try {
    const template = await DesignTemplate.findByPk(req.params.id, {
      include: [
        { model: ClothingCategory, as: 'category' },
        { model: ClothingModel, as: 'model' },
      ],
    });
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json(template);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/templates', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const template = await DesignTemplate.create(req.body);
    res.status(201).json(template);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/templates/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await DesignTemplate.update(req.body, { where: { id: req.params.id } });
    const template = await DesignTemplate.findByPk(req.params.id);
    res.json(template);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/templates/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await DesignTemplate.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CUSTOMER DESIGNS ====================

router.get('/designs', authenticateToken, async (req, res) => {
  try {
    const where = { userId: req.user.id };
    if (req.query.status) where.status = req.query.status;

    const designs = await CustomerDesign.findAll({
      where,
      order: [['updatedAt', 'DESC']],
      include: [
        { model: ClothingModel, as: 'model' },
        { model: DesignTemplate, as: 'template' },
      ],
    });
    res.json(designs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/designs/all', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const designs = await CustomerDesign.findAll({
      order: [['updatedAt', 'DESC']],
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: ClothingModel, as: 'model' },
        { model: DesignTemplate, as: 'template' },
      ],
    });
    res.json(designs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/designs/:id', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.id, {
      include: [
        { model: ClothingModel, as: 'model' },
        { model: DesignTemplate, as: 'template' },
        { model: DesignElement, as: 'elements' },
        { model: DesignFile, as: 'files' },
      ],
    });
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json(design);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/designs/public/:shareToken', async (req, res) => {
  try {
    const design = await CustomerDesign.findOne({
      where: { shareToken: req.params.shareToken, isPublic: true },
      include: [
        { model: ClothingModel, as: 'model' },
        { model: DesignElement, as: 'elements' },
      ],
    });
    if (!design) return res.status(404).json({ error: 'Design not found' });
    res.json(design);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/designs', authenticateToken, async (req, res) => {
  try {
    const designData = {
      ...req.body,
      userId: req.user.id,
    };

    if (designData.isPublic) {
      designData.shareToken = require('crypto').randomBytes(16).toString('hex');
    }

    const design = await CustomerDesign.create(designData);
    res.status(201).json(design);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/designs/:id', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.id);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updateData = { ...req.body };
    if (updateData.isPublic && !design.shareToken) {
      updateData.shareToken = require('crypto').randomBytes(16).toString('hex');
    }

    await design.update(updateData);
    res.json(design);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/designs/:id', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.id);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await design.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DESIGN ELEMENTS ====================

router.get('/designs/:designId/elements', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.designId);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const elements = await DesignElement.findAll({
      where: { designId: req.params.designId },
      order: [['layerOrder', 'ASC']],
    });
    res.json(elements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/designs/:designId/elements', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.designId);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const element = await DesignElement.create({
      ...req.body,
      designId: req.params.designId,
    });
    res.status(201).json(element);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/designs/:designId/elements/:elementId', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.designId);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const element = await DesignElement.findByPk(req.params.elementId);
    if (!element || element.designId !== parseInt(req.params.designId)) {
      return res.status(404).json({ error: 'Element not found' });
    }

    await element.update(req.body);
    res.json(element);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/designs/:designId/elements/:elementId', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.designId);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const element = await DesignElement.findByPk(req.params.elementId);
    if (!element || element.designId !== parseInt(req.params.designId)) {
      return res.status(404).json({ error: 'Element not found' });
    }

    await element.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/designs/:designId/elements/reorder', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.designId);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { elementOrders } = req.body;

    for (const { id, layerOrder } of elementOrders) {
      await DesignElement.update({ layerOrder }, { where: { id, designId: req.params.designId } });
    }

    const elements = await DesignElement.findAll({
      where: { designId: req.params.designId },
      order: [['layerOrder', 'ASC']],
    });
    res.json(elements);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== DESIGN CUSTOMIZATIONS (History) ====================

router.get('/designs/:designId/customizations', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.designId);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const customizations = await DesignCustomization.findAll({
      where: { designId: req.params.designId },
      order: [['createdAt', 'DESC']],
      include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
    });
    res.json(customizations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CUSTOM DESIGN ORDERS ====================

const generateOrderNumber = () => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `CDO-${year}${month}${day}-${random}`;
};

router.get('/orders', authenticateToken, async (req, res) => {
  try {
    const where = { userId: req.user.id };
    if (req.query.status) where.status = req.query.status;

    const orders = await CustomDesignOrder.findAll({
      where,
      order: [['createdAt', 'DESC']],
      include: [
        { model: CustomDesignOrderItem, as: 'items' },
        { model: CustomerDesign, as: 'design' },
      ],
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/orders/all', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.assignedTo) where.assignedTo = req.query.assignedTo;

    const orders = await CustomDesignOrder.findAll({
      where,
      order: [['createdAt', 'DESC']],
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: User, as: 'assignee', attributes: { exclude: ['password'] } },
        { model: CustomDesignOrderItem, as: 'items' },
        { model: CustomerDesign, as: 'design' },
      ],
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/orders/:id', authenticateToken, async (req, res) => {
  try {
    const order = await CustomDesignOrder.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: { exclude: ['password'] } },
        { model: User, as: 'assignee', attributes: { exclude: ['password'] } },
        { model: CustomDesignOrderItem, as: 'items', include: [
          { model: ClothingModel, as: 'model' },
          { model: CustomerDesign, as: 'design' },
          { model: User, as: 'assignee', attributes: { exclude: ['password'] } },
        ]},
        { model: CustomerDesign, as: 'design' },
        { model: DesignOrderStatusHistory, as: 'statusHistory', include: [
          { model: User, as: 'changer', attributes: ['id', 'name'] },
        ]},
        { model: DesignFile, as: 'files' },
      ],
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    if (order.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/orders', authenticateToken, async (req, res) => {
  try {
    const { items, ...orderData } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must have at least one item' });
    }

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const model = await ClothingModel.findByPk(item.modelId);
      if (!model) {
        return res.status(400).json({ error: `Model ${item.modelId} not found` });
      }

      const basePrice = Number(model.basePrice) || 0;
      const fabricCost = item.fabricCost || 0;
      const customizationCost = item.customizationCost || 0;
      const printCost = item.printCost || 0;
      const sizeModifier = item.sizeModifier || 0;
      const unitPrice = basePrice + fabricCost + customizationCost + printCost + sizeModifier;
      const totalPrice = unitPrice * (item.quantity || 1);

      subtotal += totalPrice;

      orderItems.push({
        modelId: item.modelId,
        designId: item.designId || null,
        name: item.name || model.name,
        description: item.description,
        designConfigSnapshot: item.designConfigSnapshot || {},
        fabricSelections: item.fabricSelections || {},
        designElements: item.designElements || [],
        size: item.size,
        quantity: item.quantity || 1,
        basePrice,
        fabricCost,
        customizationCost,
        printCost,
        sizeModifier,
        unitPrice,
        totalPrice,
      });
    }

    const taxAmount = orderData.taxAmount || subtotal * 0.16;
    const shippingAmount = orderData.shippingAmount || 0;
    const discountAmount = orderData.discountAmount || 0;
    const totalAmount = subtotal + taxAmount + shippingAmount - discountAmount;

    const order = await CustomDesignOrder.create({
      ...orderData,
      orderNumber: generateOrderNumber(),
      userId: req.user.id,
      subtotal,
      taxAmount,
      shippingAmount,
      discountAmount,
      totalAmount,
      status: 'submitted',
    });

    for (const itemData of orderItems) {
      await CustomDesignOrderItem.create({
        ...itemData,
        orderId: order.id,
      });
    }

    await DesignOrderStatusHistory.create({
      orderId: order.id,
      fromStatus: null,
      toStatus: 'submitted',
      changedBy: req.user.id,
      reason: 'Order submitted by customer',
      changeSource: 'customer_action',
    });

    const completeOrder = await CustomDesignOrder.findByPk(order.id, {
      include: [
        { model: CustomDesignOrderItem, as: 'items' },
        { model: CustomerDesign, as: 'design' },
      ],
    });

    res.status(201).json(completeOrder);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/orders/:id/status', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const { status, reason, assignedTo, productionNotes, estimatedCompletionDate } = req.body;

    const order = await CustomDesignOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const previousStatus = order.status;
    const validTransitions = {
      'draft': ['submitted', 'cancelled'],
      'submitted': ['under_review', 'cancelled'],
      'under_review': ['quote_sent', 'rejected', 'cancelled'],
      'quote_sent': ['approved', 'rejected', 'cancelled'],
      'approved': ['in_production', 'cancelled'],
      'in_production': ['quality_check', 'cancelled'],
      'quality_check': ['ready_for_delivery', 'in_production', 'cancelled'],
      'ready_for_delivery': ['delivered', 'cancelled'],
      'delivered': [],
      'cancelled': [],
      'rejected': [],
    };

    if (!validTransitions[previousStatus]?.includes(status)) {
      return res.status(400).json({
        error: `Invalid status transition from ${previousStatus} to ${status}`
      });
    }

    const updateData = { status };
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (productionNotes) updateData.productionNotes = productionNotes;
    if (estimatedCompletionDate) updateData.estimatedCompletionDate = estimatedCompletionDate;
    if (status === 'delivered') updateData.actualCompletionDate = new Date();
    if (status === 'rejected') updateData.rejectionReason = reason;

    await order.update(updateData);

    await DesignOrderStatusHistory.create({
      orderId: order.id,
      fromStatus: previousStatus,
      toStatus: status,
      changedBy: req.user.id,
      reason: reason || `Status changed from ${previousStatus} to ${status}`,
      changeSource: 'manual',
    });

    if (status === 'delivered' || status === 'in_production') {
      await CustomDesignOrderItem.update(
        { productionStatus: status === 'delivered' ? 'shipped' : status },
        { where: { orderId: order.id } }
      );
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/orders/:id', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const order = await CustomDesignOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    await order.update(req.body);
    res.json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/orders/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const order = await CustomDesignOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    if (order.status !== 'draft' && order.status !== 'cancelled') {
      return res.status(400).json({ error: 'Can only delete draft or cancelled orders' });
    }

    await order.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ORDER ITEMS ====================

router.put('/order-items/:id/status', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const { productionStatus, assignedTo, productionNotes } = req.body;

    const item = await CustomDesignOrderItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Order item not found' });

    const previousStatus = item.productionStatus;
    const validTransitions = {
      'pending': ['cutting', 'cancelled'],
      'cutting': ['printing', 'sewing', 'pending'],
      'printing': ['sewing', 'cutting'],
      'sewing': ['finishing', 'printing'],
      'finishing': ['quality_check', 'sewing'],
      'quality_check': ['packed', 'finishing'],
      'packed': ['shipped', 'quality_check'],
      'shipped': ['delivered'],
      'delivered': [],
    };

    if (!validTransitions[previousStatus]?.includes(productionStatus)) {
      return res.status(400).json({
        error: `Invalid production status transition from ${previousStatus} to ${productionStatus}`
      });
    }

    const updateData = { productionStatus };
    if (assignedTo) updateData.assignedTo = assignedTo;
    if (productionNotes) updateData.productionNotes = productionNotes;

    await item.update(updateData);

    await DesignOrderStatusHistory.create({
      orderId: item.orderId,
      orderItemId: item.id,
      fromStatus: previousStatus,
      toStatus: productionStatus,
      changedBy: req.user.id,
      reason: `Production status changed from ${previousStatus} to ${productionStatus}`,
      changeSource: 'manual',
    });

    const order = await CustomDesignOrder.findByPk(item.orderId);
    const allItems = await CustomDesignOrderItem.findAll({ where: { orderId: item.orderId } });

    const allSameStatus = allItems.every(i => i.productionStatus === productionStatus);
    if (allSameStatus && order) {
      const orderStatusMap = {
        'cutting': 'in_production',
        'printing': 'in_production',
        'sewing': 'in_production',
        'finishing': 'in_production',
        'quality_check': 'quality_check',
        'packed': 'ready_for_delivery',
        'shipped': 'ready_for_delivery',
        'delivered': 'delivered',
      };

      if (orderStatusMap[productionStatus]) {
        await order.update({ status: orderStatusMap[productionStatus] });
      }
    }

    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/order-items/:id', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const item = await CustomDesignOrderItem.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Order item not found' });

    await item.update(req.body);
    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== DESIGN FILES ====================

const fileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const designDir = path.join(uploadsDir, 'designs');
    if (!fs.existsSync(designDir)) {
      fs.mkdirSync(designDir, { recursive: true });
    }
    cb(null, designDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const designFileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'image/gif',
    'model/gltf+json',
    'model/gltf-binary',
    'application/octet-stream',
    'application/pdf',
  ];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('نوع الملف غير مدعوم'), false);
  }
};

const uploadDesignFile = multer({
  storage: fileStorage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: designFileFilter,
});

router.post('/designs/:designId/files', authenticateToken, uploadDesignFile.single('file'), async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.designId);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `/uploads/designs/${req.file.filename}`;

    const designFile = await DesignFile.create({
      designId: req.params.designId,
      uploadedBy: req.user.id,
      fileType: req.body.fileType || 'other',
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: fileUrl,
      fileUrl,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      storage: 'local',
    });

    res.status(201).json(designFile);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/designs/:designId/files', authenticateToken, async (req, res) => {
  try {
    const design = await CustomerDesign.findByPk(req.params.designId);
    if (!design) return res.status(404).json({ error: 'Design not found' });

    if (design.userId !== req.user.id && !['admin', 'sales'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const files = await DesignFile.findAll({
      where: { designId: req.params.designId },
      order: [['createdAt', 'DESC']],
    });
    res.json(files);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/files/:id', authenticateToken, async (req, res) => {
  try {
    const file = await DesignFile.findByPk(req.params.id);
    if (!file) return res.status(404).json({ error: 'File not found' });

    const design = await CustomerDesign.findByPk(file.designId);
    if (design && design.userId !== req.user.id && !['admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    if (file.filePath) {
      const filePath = path.resolve(__dirname, '../../', file.filePath);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await file.destroy();
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== PRICING RULES ====================

router.get('/pricing-rules', authenticateToken, requireRole(['admin', 'sales']), async (req, res) => {
  try {
    const where = { isActive: true };
    if (req.query.ruleType) where.ruleType = req.query.ruleType;

    const rules = await PricingRule.findAll({
      where,
      order: [['priority', 'DESC'], ['createdAt', 'ASC']],
      include: [{ model: User, as: 'specificCustomer', attributes: ['id', 'name', 'email'] }],
    });
    res.json(rules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/pricing-rules/all', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const rules = await PricingRule.findAll({
      order: [['priority', 'DESC'], ['createdAt', 'ASC']],
      include: [{ model: User, as: 'specificCustomer', attributes: ['id', 'name', 'email'] }],
    });
    res.json(rules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/pricing-rules', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const rule = await PricingRule.create(req.body);
    res.status(201).json(rule);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/pricing-rules/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await PricingRule.update(req.body, { where: { id: req.params.id } });
    const rule = await PricingRule.findByPk(req.params.id);
    res.json(rule);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/pricing-rules/:id', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    await PricingRule.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== CALCULATE PRICE ====================

router.post('/calculate-price', authenticateToken, async (req, res) => {
  try {
    const { modelId, fabricSelections, designElements, size, quantity = 1 } = req.body;

    const model = await ClothingModel.findByPk(modelId, {
      include: [{ model: ClothingCategory, as: 'category' }],
    });
    if (!model) return res.status(404).json({ error: 'Model not found' });

    let basePrice = Number(model.basePrice) || 0;
    let fabricCost = 0;
    let customizationCost = 0;
    let printCost = 0;

    if (fabricSelections) {
      for (const [zoneId, selection] of Object.entries(fabricSelections)) {
        if (selection.fabricTypeId) {
          const fabric = await FabricType.findByPk(selection.fabricTypeId);
          if (fabric) {
            fabricCost += Number(fabric.basePrice) || 0;
          }
        }
        if (selection.fabricTextureId) {
          const texture = await FabricTexture.findByPk(selection.fabricTextureId);
          if (texture) {
            fabricCost += Number(texture.priceModifier) || 0;
          }
        }
      }
    }

    if (designElements && designElements.length > 0) {
      for (const element of designElements) {
        if (element.type === 'logo' || element.type === 'graphic') {
          customizationCost += 5;
        } else if (element.type === 'text') {
          customizationCost += 3;
        }

        if (element.printTechniqueId) {
          printCost += 10;
        }
      }
    }

    let sizeModifier = 0;
    if (size && model.sizePriceModifiers && model.sizePriceModifiers[size]) {
      sizeModifier = Number(model.sizePriceModifiers[size]) || 0;
    }

    const unitPrice = basePrice + fabricCost + customizationCost + printCost + sizeModifier;
    const subtotal = unitPrice * quantity;
    const taxAmount = subtotal * 0.16;
    const totalAmount = subtotal + taxAmount;

    res.json({
      basePrice,
      fabricCost,
      customizationCost,
      printCost,
      sizeModifier,
      unitPrice,
      quantity,
      subtotal,
      taxAmount,
      totalAmount,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;