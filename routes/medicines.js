const express = require('express');
const Medicine = require('../models/Medicine');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateMedicine } = require('../utils/validation');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all medicines
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, category, search, manufacturer } = req.query;
  
  const filter = { isActive: true };
  if (category) filter.category = category;
  if (manufacturer) filter.manufacturer = { $regex: manufacturer, $options: 'i' };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { genericName: { $regex: search, $options: 'i' } },
      { manufacturer: { $regex: search, $options: 'i' } }
    ];
  }

  const medicines = await Medicine.find(filter)
    .populate('createdBy', 'firstName lastName email')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Medicine.countDocuments(filter);

  res.json({
    success: true,
    message: 'Medicines retrieved successfully',
    data: {
      medicines,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// Get medicine by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id)
    .populate('createdBy', 'firstName lastName email');
  
  if (!medicine || !medicine.isActive) {
    return res.status(404).json({
      success: false,
      message: 'Medicine not found'
    });
  }

  res.json({
    success: true,
    message: 'Medicine retrieved successfully',
    data: medicine
  });
}));

// Create new medicine (suppliers and admin only)
router.post('/', requireRole(['admin', 'supplier']), asyncHandler(async (req, res) => {
  const { error, value } = validateMedicine(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  const medicine = new Medicine({
    ...value,
    createdBy: req.user._id
  });

  await medicine.save();
  await medicine.populate('createdBy', 'firstName lastName email');

  res.status(201).json({
    success: true,
    message: 'Medicine created successfully',
    data: medicine
  });
}));

// Update medicine
router.put('/:id', requireRole(['admin', 'supplier']), asyncHandler(async (req, res) => {
  const { error, value } = validateMedicine(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  const medicine = await Medicine.findById(req.params.id);
  
  if (!medicine || !medicine.isActive) {
    return res.status(404).json({
      success: false,
      message: 'Medicine not found'
    });
  }

  // Only admin or the creator can update
  if (req.user.role !== 'admin' && medicine.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  Object.assign(medicine, value);
  await medicine.save();
  await medicine.populate('createdBy', 'firstName lastName email');

  res.json({
    success: true,
    message: 'Medicine updated successfully',
    data: medicine
  });
}));

// Delete medicine (soft delete)
router.delete('/:id', requireRole(['admin', 'supplier']), asyncHandler(async (req, res) => {
  const medicine = await Medicine.findById(req.params.id);
  
  if (!medicine || !medicine.isActive) {
    return res.status(404).json({
      success: false,
      message: 'Medicine not found'
    });
  }

  // Only admin or the creator can delete
  if (req.user.role !== 'admin' && medicine.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  medicine.isActive = false;
  await medicine.save();

  res.json({
    success: true,
    message: 'Medicine deleted successfully'
  });
}));

module.exports = router;