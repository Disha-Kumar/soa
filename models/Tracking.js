const mongoose = require('mongoose');

const trackingSchema = new mongoose.Schema({
  trackingNumber: {
    type: String,
    required: true,
    unique: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  status: {
    type: String,
    enum: ['created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'exception'],
    default: 'created'
  },
  currentLocation: {
    address: String,
    city: String,
    state: String,
    country: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  events: [{
    status: {
      type: String,
      required: true
    },
    location: {
      address: String,
      city: String,
      state: String,
      country: String
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    description: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  estimatedDeliveryDate: Date,
  actualDeliveryDate: Date,
  carrier: {
    name: String,
    contactInfo: String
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

// Generate tracking number before saving
trackingSchema.pre('save', async function(next) {
  if (this.isNew && !this.trackingNumber) {
    const randomNum = Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
    this.trackingNumber = `TRK${randomNum}`;
  }
  next();
});

// Method to add tracking event
trackingSchema.methods.addEvent = function(status, location, description, updatedBy) {
  this.events.push({
    status,
    location,
    description,
    updatedBy,
    timestamp: new Date()
  });
  
  this.status = status;
  
  if (location) {
    this.currentLocation = {
      ...location,
      lastUpdated: new Date()
    };
  }
  
  if (status === 'delivered') {
    this.actualDeliveryDate = new Date();
  }
};

// Indexes
trackingSchema.index({ trackingNumber: 1 });
trackingSchema.index({ order: 1 });
trackingSchema.index({ status: 1 });

module.exports = mongoose.model('Tracking', trackingSchema);