const Joi = require('joi');

const userRegistrationSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('admin', 'supplier', 'distributor', 'pharmacy', 'hospital').default('pharmacy'),
  organization: Joi.object({
    name: Joi.string().required(),
    type: Joi.string().valid('manufacturer', 'distributor', 'pharmacy', 'hospital', 'clinic').required(),
    address: Joi.string(),
    phone: Joi.string(),
    license: Joi.string()
  }).required()
});

const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const medicineSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  genericName: Joi.string().min(2).max(100).required(),
  category: Joi.string().valid('antibiotic', 'analgesic', 'antiviral', 'vaccine', 'supplement', 'other').required(),
  dosageForm: Joi.string().valid('tablet', 'capsule', 'syrup', 'injection', 'cream', 'drops').required(),
  strength: Joi.string().required(),
  manufacturer: Joi.string().required(),
  description: Joi.string().max(500),
  sideEffects: Joi.array().items(Joi.string()),
  contraindications: Joi.array().items(Joi.string()),
  storageConditions: Joi.object({
    temperature: Joi.object({
      min: Joi.number(),
      max: Joi.number(),
      unit: Joi.string().valid('celsius', 'fahrenheit').default('celsius')
    }),
    humidity: Joi.object({
      min: Joi.number().min(0).max(100),
      max: Joi.number().min(0).max(100)
    }),
    specialRequirements: Joi.array().items(Joi.string())
  }),
  regulatoryInfo: Joi.object({
    approvalNumber: Joi.string(),
    approvedBy: Joi.string(),
    approvalDate: Joi.date(),
    expiryDate: Joi.date()
  }),
  pricing: Joi.object({
    unitPrice: Joi.number().min(0).required(),
    currency: Joi.string().default('USD')
  }).required()
});

const inventorySchema = Joi.object({
  medicine: Joi.string().required(),
  batchNumber: Joi.string().required(),
  quantity: Joi.number().min(0).required(),
  unit: Joi.string().valid('pieces', 'boxes', 'bottles', 'vials', 'strips').required(),
  expiryDate: Joi.date().required(),
  manufacturingDate: Joi.date(),
  costPrice: Joi.number().min(0).required(),
  sellingPrice: Joi.number().min(0).required(),
  location: Joi.object({
    warehouse: Joi.string(),
    section: Joi.string(),
    shelf: Joi.string()
  }),
  notes: Joi.string().max(500)
});

const orderSchema = Joi.object({
  supplier: Joi.string().required(),
  items: Joi.array().items(Joi.object({
    medicine: Joi.string().required(),
    quantity: Joi.number().min(1).required(),
    unitPrice: Joi.number().min(0).required()
  })).min(1).required(),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal'),
  deliveryAddress: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    zipCode: Joi.string().required(),
    country: Joi.string().required(),
    contactPerson: Joi.string(),
    contactPhone: Joi.string()
  }).required(),
  expectedDeliveryDate: Joi.date(),
  notes: Joi.string().max(500)
});

const trackingEventSchema = Joi.object({
  status: Joi.string().valid('created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'exception').required(),
  location: Joi.object({
    address: Joi.string(),
    city: Joi.string(),
    state: Joi.string(),
    country: Joi.string()
  }),
  description: Joi.string().max(500)
});

const validateUserRegistration = (data) => userRegistrationSchema.validate(data);
const validateUserLogin = (data) => userLoginSchema.validate(data);
const validateMedicine = (data) => medicineSchema.validate(data);
const validateInventory = (data) => inventorySchema.validate(data);
const validateOrder = (data) => orderSchema.validate(data);
const validateTrackingEvent = (data) => trackingEventSchema.validate(data);

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateMedicine,
  validateInventory,
  validateOrder,
  validateTrackingEvent
};