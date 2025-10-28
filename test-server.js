const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3001',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files middleware
app.use(express.static('public'));

// Logging middleware
app.use(morgan('combined'));

// In-memory data store for testing
let users = [
  {
    _id: '1',
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@example.com',
    role: 'admin',
    organization: {
      name: 'System Administration',
      type: 'manufacturer'
    },
    isActive: true,
    createdAt: new Date()
  },
  {
    _id: '2',
    firstName: 'John',
    lastName: 'Supplier',
    email: 'supplier@example.com',
    role: 'supplier',
    organization: {
      name: 'MediSupply Corp',
      type: 'manufacturer'
    },
    isActive: true,
    createdAt: new Date()
  }
];

let medicines = [
  {
    _id: '1',
    name: 'Paracetamol 500mg',
    genericName: 'Paracetamol',
    category: 'analgesic',
    dosageForm: 'tablet',
    strength: '500mg',
    manufacturer: 'PharmaCorp',
    description: 'Pain reliever and fever reducer',
    pricing: { unitPrice: 0.50, currency: 'USD' },
    isActive: true,
    createdBy: '2',
    createdAt: new Date()
  },
  {
    _id: '2',
    name: 'Amoxicillin 250mg',
    genericName: 'Amoxicillin',
    category: 'antibiotic',
    dosageForm: 'capsule',
    strength: '250mg',
    manufacturer: 'AntibioTech',
    description: 'Broad-spectrum antibiotic',
    pricing: { unitPrice: 1.25, currency: 'USD' },
    isActive: true,
    createdBy: '2',
    createdAt: new Date()
  }
];

let inventory = [
  {
    _id: '1',
    medicine: '1',
    organization: '2',
    batchNumber: 'PARA-2024-001',
    quantity: 1000,
    unit: 'pieces',
    expiryDate: new Date('2025-12-31'),
    costPrice: 0.30,
    sellingPrice: 0.50,
    status: 'available',
    createdBy: '2',
    createdAt: new Date()
  }
];

let orders = [];
let tracking = [];

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    database: 'In-Memory (Test Mode)'
  });
});

// Basic frontend route
app.get('/', (req, res) => {
  res.json({
    message: 'Medicine Supply Chain Management API - Test Mode',
    version: '1.0.0',
    mode: 'In-Memory Testing',
    documentation: '/api/docs',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      medicines: '/api/medicines',
      inventory: '/api/inventory',
      orders: '/api/orders',
      tracking: '/api/tracking'
    }
  });
});

// Simple auth endpoint for testing
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Simple validation for testing
  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }

  // For testing, accept any password
  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user,
      token: 'test-jwt-token-' + user._id
    }
  });
});

// Get all users
app.get('/api/users', (req, res) => {
  res.json({
    success: true,
    message: 'Users retrieved successfully',
    data: {
      users,
      pagination: {
        page: 1,
        limit: 10,
        total: users.length,
        pages: 1
      }
    }
  });
});

// Get all medicines
app.get('/api/medicines', (req, res) => {
  res.json({
    success: true,
    message: 'Medicines retrieved successfully',
    data: {
      medicines,
      pagination: {
        page: 1,
        limit: 10,
        total: medicines.length,
        pages: 1
      }
    }
  });
});

// Get inventory
app.get('/api/inventory', (req, res) => {
  const inventoryWithDetails = inventory.map(item => ({
    ...item,
    medicine: medicines.find(m => m._id === item.medicine),
    organization: users.find(u => u._id === item.organization)
  }));

  res.json({
    success: true,
    message: 'Inventory retrieved successfully',
    data: {
      inventory: inventoryWithDetails,
      pagination: {
        page: 1,
        limit: 10,
        total: inventory.length,
        pages: 1
      }
    }
  });
});

// Get orders
app.get('/api/orders', (req, res) => {
  res.json({
    success: true,
    message: 'Orders retrieved successfully',
    data: {
      orders,
      pagination: {
        page: 1,
        limit: 10,
        total: orders.length,
        pages: 1
      }
    }
  });
});

// Get tracking
app.get('/api/tracking', (req, res) => {
  res.json({
    success: true,
    message: 'Tracking records retrieved successfully',
    data: {
      trackings: tracking,
      pagination: {
        page: 1,
        limit: 10,
        total: tracking.length,
        pages: 1
      }
    }
  });
});

// Error handling middleware
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found - ${req.originalUrl}`
  });
});

app.use((err, req, res, next) => {
  console.error('Error occurred:', err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start server
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Medicine Supply Chain API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
  console.log(`📝 Test Mode: Using in-memory data store`);
  console.log(`\n📋 Test Credentials:`);
  console.log(`   Admin: admin@example.com / any-password`);
  console.log(`   Supplier: supplier@example.com / any-password`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    process.exit(0);
  });
});

module.exports = app;