const express = require('express');
const Tracking = require('../models/Tracking');
const Order = require('../models/Order');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateTrackingEvent } = require('../utils/validation');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get tracking by tracking number (public access for customers)
router.get('/:trackingNumber', asyncHandler(async (req, res) => {
  const tracking = await Tracking.findOne({ trackingNumber: req.params.trackingNumber })
    .populate({
      path: 'order',
      populate: [
        { path: 'customer', select: 'firstName lastName organization.name' },
        { path: 'supplier', select: 'firstName lastName organization.name' },
        { path: 'items.medicine', select: 'name genericName' }
      ]
    })
    .populate('events.updatedBy', 'firstName lastName');
  
  if (!tracking) {
    return res.status(404).json({
      success: false,
      message: 'Tracking information not found'
    });
  }

  // Users can only view tracking for orders they're involved in unless admin
  if (req.user.role !== 'admin' && 
      tracking.order.customer._id.toString() !== req.user._id.toString() &&
      tracking.order.supplier._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  res.json({
    success: true,
    message: 'Tracking information retrieved successfully',
    data: tracking
  });
}));

// Add tracking event (suppliers and admin only)
router.post('/:trackingNumber/events', requireRole(['admin', 'supplier', 'distributor']), asyncHandler(async (req, res) => {
  const { error, value } = validateTrackingEvent(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  const tracking = await Tracking.findOne({ trackingNumber: req.params.trackingNumber });
  
  if (!tracking) {
    return res.status(404).json({
      success: false,
      message: 'Tracking information not found'
    });
  }

  // Add the tracking event
  tracking.addEvent(value.status, value.location, value.description, req.user._id);
  await tracking.save();

  // Update order status if delivered
  if (value.status === 'delivered') {
    await Order.findByIdAndUpdate(tracking.order, {
      status: 'delivered',
      actualDeliveryDate: new Date()
    });
  }

  await tracking.populate([
    {
      path: 'order',
      populate: [
        { path: 'customer', select: 'firstName lastName organization.name' },
        { path: 'supplier', select: 'firstName lastName organization.name' }
      ]
    },
    { path: 'events.updatedBy', select: 'firstName lastName' }
  ]);

  res.json({
    success: true,
    message: 'Tracking event added successfully',
    data: tracking
  });
}));

// Get all tracking records (admin and suppliers only)
router.get('/', requireRole(['admin', 'supplier', 'distributor']), asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  
  const filter = {};
  if (status) filter.status = status;

  const trackings = await Tracking.find(filter)
    .populate({
      path: 'order',
      populate: [
        { path: 'customer', select: 'firstName lastName organization.name' },
        { path: 'supplier', select: 'firstName lastName organization.name' }
      ]
    })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Tracking.countDocuments(filter);

  res.json({
    success: true,
    message: 'Tracking records retrieved successfully',
    data: {
      trackings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// Update tracking information (suppliers and admin only)
router.put('/:trackingNumber', requireRole(['admin', 'supplier', 'distributor']), asyncHandler(async (req, res) => {
  const tracking = await Tracking.findOne({ trackingNumber: req.params.trackingNumber });
  
  if (!tracking) {
    return res.status(404).json({
      success: false,
      message: 'Tracking information not found'
    });
  }

  const allowedUpdates = ['estimatedDeliveryDate', 'carrier', 'notes'];
  const updates = {};

  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });

  Object.assign(tracking, updates);
  await tracking.save();

  await tracking.populate({
    path: 'order',
    populate: [
      { path: 'customer', select: 'firstName lastName organization.name' },
      { path: 'supplier', select: 'firstName lastName organization.name' }
    ]
  });

  res.json({
    success: true,
    message: 'Tracking information updated successfully',
    data: tracking
  });
}));

// Get tracking statistics
router.get('/stats/summary', requireRole(['admin', 'supplier', 'distributor']), asyncHandler(async (req, res) => {
  const stats = await Tracking.aggregate([
    {
      $group: {
        _id: null,
        totalShipments: { $sum: 1 },
        createdShipments: {
          $sum: { $cond: [{ $eq: ['$status', 'created'] }, 1, 0] }
        },
        pickedUpShipments: {
          $sum: { $cond: [{ $eq: ['$status', 'picked_up'] }, 1, 0] }
        },
        inTransitShipments: {
          $sum: { $cond: [{ $eq: ['$status', 'in_transit'] }, 1, 0] }
        },
        outForDeliveryShipments: {
          $sum: { $cond: [{ $eq: ['$status', 'out_for_delivery'] }, 1, 0] }
        },
        deliveredShipments: {
          $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
        },
        exceptionShipments: {
          $sum: { $cond: [{ $eq: ['$status', 'exception'] }, 1, 0] }
        }
      }
    }
  ]);

  const result = stats.length > 0 ? stats[0] : {
    totalShipments: 0,
    createdShipments: 0,
    pickedUpShipments: 0,
    inTransitShipments: 0,
    outForDeliveryShipments: 0,
    deliveredShipments: 0,
    exceptionShipments: 0
  };

  res.json({
    success: true,
    message: 'Tracking statistics retrieved successfully',
    data: result
  });
}));

module.exports = router;