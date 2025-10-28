const express = require('express');
const Inventory = require('../models/Inventory');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateInventory } = require('../utils/validation');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get inventory items
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, medicine, expiringSoon } = req.query;
  
  const filter = {};
  
  // Filter by organization (users can only see their own inventory unless admin)
  if (req.user.role !== 'admin') {
    filter.organization = req.user._id;
  }
  
  if (status) filter.status = status;
  if (medicine) filter.medicine = medicine;
  
  // Filter items expiring soon (within 30 days)
  if (expiringSoon === 'true') {
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    filter.expiryDate = { $lte: thirtyDaysFromNow };
  }

  const inventory = await Inventory.find(filter)
    .populate('medicine', 'name genericName category dosageForm')
    .populate('organization', 'firstName lastName organization.name')
    .populate('createdBy', 'firstName lastName')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Inventory.countDocuments(filter);

  res.json({
    success: true,
    message: 'Inventory retrieved successfully',
    data: {
      inventory,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// Get inventory item by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const inventory = await Inventory.findById(req.params.id)
    .populate('medicine', 'name genericName category dosageForm manufacturer')
    .populate('organization', 'firstName lastName organization')
    .populate('createdBy', 'firstName lastName');
  
  if (!inventory) {
    return res.status(404).json({
      success: false,
      message: 'Inventory item not found'
    });
  }

  // Users can only view their own inventory unless admin
  if (req.user.role !== 'admin' && inventory.organization._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  res.json({
    success: true,
    message: 'Inventory item retrieved successfully',
    data: inventory
  });
}));

// Add inventory item
router.post('/', requireRole(['admin', 'supplier', 'distributor', 'pharmacy', 'hospital']), asyncHandler(async (req, res) => {
  const { error, value } = validateInventory(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  const inventory = new Inventory({
    ...value,
    organization: req.user._id,
    createdBy: req.user._id
  });

  await inventory.save();
  await inventory.populate([
    { path: 'medicine', select: 'name genericName category dosageForm' },
    { path: 'organization', select: 'firstName lastName organization.name' },
    { path: 'createdBy', select: 'firstName lastName' }
  ]);

  res.status(201).json({
    success: true,
    message: 'Inventory item added successfully',
    data: inventory
  });
}));

// Update inventory item
router.put('/:id', asyncHandler(async (req, res) => {
  const inventory = await Inventory.findById(req.params.id);
  
  if (!inventory) {
    return res.status(404).json({
      success: false,
      message: 'Inventory item not found'
    });
  }

  // Users can only update their own inventory unless admin
  if (req.user.role !== 'admin' && inventory.organization.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  const allowedUpdates = ['quantity', 'costPrice', 'sellingPrice', 'location', 'status', 'notes'];
  const updates = {};

  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  Object.assign(inventory, updates);
  await inventory.save();
  await inventory.populate([
    { path: 'medicine', select: 'name genericName category dosageForm' },
    { path: 'organization', select: 'firstName lastName organization.name' },
    { path: 'createdBy', select: 'firstName lastName' }
  ]);

  res.json({
    success: true,
    message: 'Inventory item updated successfully',
    data: inventory
  });
}));

// Delete inventory item
router.delete('/:id', asyncHandler(async (req, res) => {
  const inventory = await Inventory.findById(req.params.id);
  
  if (!inventory) {
    return res.status(404).json({
      success: false,
      message: 'Inventory item not found'
    });
  }

  // Users can only delete their own inventory unless admin
  if (req.user.role !== 'admin' && inventory.organization.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  await Inventory.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Inventory item deleted successfully'
  });
}));

// Get inventory statistics
router.get('/stats/summary', asyncHandler(async (req, res) => {
  const filter = {};
  
  // Filter by organization for non-admin users
  if (req.user.role !== 'admin') {
    filter.organization = req.user._id;
  }

  const stats = await Inventory.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        totalItems: { $sum: 1 },
        totalQuantity: { $sum: '$quantity' },
        totalValue: { $sum: { $multiply: ['$quantity', '$sellingPrice'] } },
        availableItems: {
          $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] }
        },
        expiredItems: {
          $sum: { $cond: [{ $eq: ['$status', 'expired'] }, 1, 0] }
        },
        lowStockItems: {
          $sum: { $cond: [{ $lt: ['$quantity', 10] }, 1, 0] }
        }
      }
    }
  ]);

  const result = stats.length > 0 ? stats[0] : {
    totalItems: 0,
    totalQuantity: 0,
    totalValue: 0,
    availableItems: 0,
    expiredItems: 0,
    lowStockItems: 0
  };

  res.json({
    success: true,
    message: 'Inventory statistics retrieved successfully',
    data: result
  });
}));

module.exports = router;