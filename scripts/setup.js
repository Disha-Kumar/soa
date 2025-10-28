const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Medicine = require('../models/Medicine');
const Inventory = require('../models/Inventory');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medicine-supply-chain');
    logger.info('MongoDB Connected for setup');
  } catch (error) {
    logger.error('Database connection error:', error);
    process.exit(1);
  }
};

const createSampleData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Medicine.deleteMany({});
    await Inventory.deleteMany({});
    
    logger.info('Cleared existing data');

    // Create admin user
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: process.env.ADMIN_EMAIL || 'admin@example.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'admin',
      organization: {
        name: 'System Administration',
        type: 'manufacturer',
        address: '123 Admin Street, Admin City',
        phone: '+1-555-0001',
        license: 'ADMIN-001'
      }
    });
    await adminUser.save();
    logger.info('Created admin user');

    // Create supplier user
    const supplierUser = new User({
      firstName: 'John',
      lastName: 'Supplier',
      email: 'supplier@example.com',
      password: 'supplier123',
      role: 'supplier',
      organization: {
        name: 'MediSupply Corp',
        type: 'manufacturer',
        address: '456 Supply Avenue, Supply City',
        phone: '+1-555-0002',
        license: 'SUP-001'
      }
    });
    await supplierUser.save();
    logger.info('Created supplier user');

    // Create pharmacy user
    const pharmacyUser = new User({
      firstName: 'Jane',
      lastName: 'Pharmacist',
      email: 'pharmacy@example.com',
      password: 'pharmacy123',
      role: 'pharmacy',
      organization: {
        name: 'City Pharmacy',
        type: 'pharmacy',
        address: '789 Pharmacy Road, Pharmacy City',
        phone: '+1-555-0003',
        license: 'PHARM-001'
      }
    });
    await pharmacyUser.save();
    logger.info('Created pharmacy user');

    // Create hospital user
    const hospitalUser = new User({
      firstName: 'Dr. Mike',
      lastName: 'Hospital',
      email: 'hospital@example.com',
      password: 'hospital123',
      role: 'hospital',
      organization: {
        name: 'General Hospital',
        type: 'hospital',
        address: '321 Hospital Street, Medical City',
        phone: '+1-555-0004',
        license: 'HOSP-001'
      }
    });
    await hospitalUser.save();
    logger.info('Created hospital user');

    // Create sample medicines
    const medicines = [
      {
        name: 'Paracetamol 500mg',
        genericName: 'Paracetamol',
        category: 'analgesic',
        dosageForm: 'tablet',
        strength: '500mg',
        manufacturer: 'PharmaCorp',
        description: 'Pain reliever and fever reducer',
        sideEffects: ['Nausea', 'Stomach upset'],
        contraindications: ['Liver disease', 'Alcohol dependency'],
        storageConditions: {
          temperature: { min: 15, max: 25, unit: 'celsius' },
          humidity: { min: 30, max: 60 },
          specialRequirements: ['Keep in original container', 'Protect from light']
        },
        regulatoryInfo: {
          approvalNumber: 'FDA-001',
          approvedBy: 'FDA',
          approvalDate: new Date('2020-01-01'),
          expiryDate: new Date('2025-01-01')
        },
        pricing: { unitPrice: 0.50, currency: 'USD' },
        createdBy: supplierUser._id
      },
      {
        name: 'Amoxicillin 250mg',
        genericName: 'Amoxicillin',
        category: 'antibiotic',
        dosageForm: 'capsule',
        strength: '250mg',
        manufacturer: 'AntibioTech',
        description: 'Broad-spectrum antibiotic',
        sideEffects: ['Diarrhea', 'Nausea', 'Skin rash'],
        contraindications: ['Penicillin allergy'],
        storageConditions: {
          temperature: { min: 2, max: 8, unit: 'celsius' },
          humidity: { min: 40, max: 70 },
          specialRequirements: ['Refrigerate', 'Keep dry']
        },
        regulatoryInfo: {
          approvalNumber: 'FDA-002',
          approvedBy: 'FDA',
          approvalDate: new Date('2019-06-01'),
          expiryDate: new Date('2024-06-01')
        },
        pricing: { unitPrice: 1.25, currency: 'USD' },
        createdBy: supplierUser._id
      },
      {
        name: 'Vitamin D3 1000IU',
        genericName: 'Cholecalciferol',
        category: 'supplement',
        dosageForm: 'tablet',
        strength: '1000IU',
        manufacturer: 'VitaHealth',
        description: 'Vitamin D supplement for bone health',
        sideEffects: ['Constipation', 'Kidney stones (high doses)'],
        contraindications: ['Hypercalcemia', 'Kidney disease'],
        storageConditions: {
          temperature: { min: 15, max: 30, unit: 'celsius' },
          humidity: { min: 20, max: 50 },
          specialRequirements: ['Keep in dry place']
        },
        regulatoryInfo: {
          approvalNumber: 'FDA-003',
          approvedBy: 'FDA',
          approvalDate: new Date('2021-03-01'),
          expiryDate: new Date('2026-03-01')
        },
        pricing: { unitPrice: 0.75, currency: 'USD' },
        createdBy: supplierUser._id
      }
    ];

    const createdMedicines = await Medicine.insertMany(medicines);
    logger.info('Created sample medicines');

    // Create sample inventory
    const inventoryItems = [
      {
        medicine: createdMedicines[0]._id,
        organization: supplierUser._id,
        batchNumber: 'PARA-2024-001',
        quantity: 1000,
        unit: 'pieces',
        expiryDate: new Date('2025-12-31'),
        manufacturingDate: new Date('2024-01-15'),
        costPrice: 0.30,
        sellingPrice: 0.50,
        location: { warehouse: 'A', section: '1', shelf: 'A1' },
        status: 'available',
        createdBy: supplierUser._id
      },
      {
        medicine: createdMedicines[1]._id,
        organization: supplierUser._id,
        batchNumber: 'AMOX-2024-001',
        quantity: 500,
        unit: 'pieces',
        expiryDate: new Date('2025-06-30'),
        manufacturingDate: new Date('2024-02-01'),
        costPrice: 0.80,
        sellingPrice: 1.25,
        location: { warehouse: 'B', section: '2', shelf: 'B1' },
        status: 'available',
        createdBy: supplierUser._id
      },
      {
        medicine: createdMedicines[2]._id,
        organization: pharmacyUser._id,
        batchNumber: 'VIT-2024-001',
        quantity: 200,
        unit: 'pieces',
        expiryDate: new Date('2026-01-31'),
        manufacturingDate: new Date('2024-01-01'),
        costPrice: 0.50,
        sellingPrice: 0.75,
        location: { warehouse: 'Main', section: 'Vitamins', shelf: 'V1' },
        status: 'available',
        createdBy: pharmacyUser._id
      }
    ];

    await Inventory.insertMany(inventoryItems);
    logger.info('Created sample inventory');

    logger.info('Sample data creation completed successfully!');
    logger.info('Login credentials:');
    logger.info(`Admin: ${adminUser.email} / ${process.env.ADMIN_PASSWORD || 'admin123'}`);
    logger.info(`Supplier: ${supplierUser.email} / supplier123`);
    logger.info(`Pharmacy: ${pharmacyUser.email} / pharmacy123`);
    logger.info(`Hospital: ${hospitalUser.email} / hospital123`);

  } catch (error) {
    logger.error('Error creating sample data:', error);
    throw error;
  }
};

const runSetup = async () => {
  try {
    await connectDB();
    await createSampleData();
    logger.info('Setup completed successfully!');
    process.exit(0);
  } catch (error) {
    logger.error('Setup failed:', error);
    process.exit(1);
  }
};

// Run setup if this file is executed directly
if (require.main === module) {
  runSetup();
}

module.exports = { createSampleData };