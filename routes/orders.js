const express = require('express');
const Order = require('../models/Order');
const Tracking = require('../models/Tracking');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateOrder } = require('../utils/validation');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get orders
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status, priority } = req.query;
  
  const filter = {};
  
  // Filter by user role
  if (req.user.role !== 'admin') {
    filter.$or = [
      { customer: req.user._id },
      { supplier: req.user._id }
    ];
  }
  
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const orders = await Order.find(filter)
    .populate('customer', 'firstName lastName organization.name')
    .populate('supplier', 'firstName lastName organization.name')
    .populate('items.medicine', 'name genericName category')
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .sort({ createdAt: -1 });

  const total = await Order.countDocuments(filter);

  res.json({
    success: true,
    message: 'Orders retrieved successfully',
    data: {
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
}));

// Get order by ID
router.get('/:id', asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('customer', 'firstName lastName organization')
    .populate('supplier', 'firstName lastName organization')
    .populate('items.medicine', 'name genericName category dosageForm manufacturer')
    .populate('createdBy', 'firstName lastName');
  
  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  // Users can only view orders they're involved in unless admin
  if (req.user.role !== 'admin' && 
      order.customer._id.toString() !== req.user._id.toString() &&
      order.supplier._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  res.json({
    success: true,
    message: 'Order retrieved successfully',
    data: order
  });
}));

// Create new order
router.post('/', asyncHandler(async (req, res) => {
  const { error, value } = validateOrder(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: error.details.map(d => d.message)
    });
  }

  // Calculate total amount
  let totalAmount = 0;
  const items = value.items.map(item => {
    const totalPrice = item.quantity * item.unitPrice;
    totalAmount += totalPrice;
    return {
      ...item,
      totalPrice
    };
  });

  const order = new Order({
    ...value,
    items,
    totalAmount,
    customer: req.user._id,
    createdBy: req.user._id
  });

  await order.save();
  await order.populate([
    { path: 'customer', select: 'firstName lastName organization.name' },
    { path: 'supplier', select: 'firstName lastName organization.name' },
    { path: 'items.medicine', select: 'name genericName category' }
  ]);

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: order
  });
}));

// Update order status
router.put('/:id/status', asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  if (!status || !['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid status'
    });
  }

  const order = await Order.findById(req.params.id);
  
  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  // Only supplier or admin can update order status
  if (req.user.role !== 'admin' && order.supplier.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  order.status = status;
  
  // Create tracking record when order is shipped
  if (status === 'shipped' && !order.trackingNumber) {
    const tracking = new Tracking({
      order: order._id,
      createdBy: req.user._id
    });
    await tracking.save();
    
    tracking.addEvent('created', null, 'Order shipped and tracking created', req.user._id);
    await tracking.save();
    
    order.trackingNumber = tracking.trackingNumber;
  }
  
  if (status === 'delivered') {
    order.actualDeliveryDate = new Date();
  }

  await order.save();
  await order.populate([
    { path: 'customer', select: 'firstName lastName organization.name' },
    { path: 'supplier', select: 'firstName lastName organization.name' },
    { path: 'items.medicine', select: 'name genericName category' }
  ]);

  res.json({
    success: true,
    message: 'Order status updated successfully',
    data: order
  });
}));

// Cancel order
router.put('/:id/cancel', asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  
  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    });
  }

  // Only customer or admin can cancel order
  if (req.user.role !== 'admin' && order.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Can only cancel pending or confirmed orders
  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({
      success: false,
      message: 'Order cannot be cancelled at this stage'
    });
  }

  order.status = 'cancelled';
  await order.save();

  res.json({
    success: true,
    message: 'Order cancelled successfully'
  });
}));

// Get order statistics
router.get('/stats/summary', asyncHandler(async (req, res) => {
  const filter = {};
  
  // Filter by user role
  if (req.user.role !== 'admin') {
    filter.$or = [
      { customer: req.user._id },
      { supplier: req.user._id }
    ];
  }

  const stats = await Order.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalValue: { $sum: '$totalAmount' },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        confirmedOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        },
        shippedOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'shipped'] }, 1, 0] }
        },
        deliveredOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
        },
        cancelledOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        }
      }
    }
  ]);

  const result = stats.length > 0 ? stats[0] : {
    totalOrders: 0,
    totalValue: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0
  };

  res.json({
    success: true,
    message: 'Order statistics retrieved successfully',
    data: result
  });
}));

module.exports = router;