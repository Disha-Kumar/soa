const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  batchNumber: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    required: true,
    enum: ['pieces', 'boxes', 'bottles', 'vials', 'strips']
  },
  expiryDate: {
    type: Date,
    required: true
  },
  manufacturingDate: Date,
  costPrice: {
    type: Number,
    required: true,
    min: 0
  },
  sellingPrice: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    warehouse: String,
    section: String,
    shelf: String
  },
  status: {
    type: String,
    enum: ['available', 'reserved', 'expired', 'damaged'],
    default: 'available'
  },
  reservedQuantity: {
    type: Number,
    default: 0,
    min: 0
  },
  notes: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes
inventorySchema.index({ medicine: 1, organization: 1 });
inventorySchema.index({ batchNumber: 1 });
inventorySchema.index({ expiryDate: 1 });
inventorySchema.index({ status: 1 });

// Virtual for available quantity
inventorySchema.virtual('availableQuantity').get(function() {
  return Math.max(0, this.quantity - this.reservedQuantity);
});

// Virtual for expiry status
inventorySchema.virtual('isExpired').get(function() {
  return new Date() > this.expiryDate;
});

// Virtual for days until expiry
inventorySchema.virtual('daysUntilExpiry').get(function() {
  const today = new Date();
  const expiry = new Date(this.expiryDate);
  const diffTime = expiry - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model('Inventory', inventorySchema);