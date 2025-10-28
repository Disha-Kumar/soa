const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  genericName: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['antibiotic', 'analgesic', 'antiviral', 'vaccine', 'supplement', 'other']
  },
  dosageForm: {
    type: String,
    required: true,
    enum: ['tablet', 'capsule', 'syrup', 'injection', 'cream', 'drops']
  },
  strength: {
    type: String,
    required: true
  },
  manufacturer: {
    type: String,
    required: true
  },
  description: String,
  sideEffects: [String],
  contraindications: [String],
  storageConditions: {
    temperature: {
      min: Number,
      max: Number,
      unit: {
        type: String,
        enum: ['celsius', 'fahrenheit'],
        default: 'celsius'
      }
    },
    humidity: {
      min: Number,
      max: Number
    },
    specialRequirements: [String]
  },
  regulatoryInfo: {
    approvalNumber: String,
    approvedBy: String,
    approvalDate: Date,
    expiryDate: Date
  },
  pricing: {
    unitPrice: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes
medicineSchema.index({ name: 1, genericName: 1 });
medicineSchema.index({ category: 1 });
medicineSchema.index({ manufacturer: 1 });

module.exports = mongoose.model('Medicine', medicineSchema);