// MongoDB initialization script for Docker
db = db.getSiblingDB('medicine-supply-chain');

// Create collections
db.createCollection('users');
db.createCollection('medicines');
db.createCollection('inventory');
db.createCollection('orders');
db.createCollection('tracking');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "organization.name": 1 });
db.users.createIndex({ "role": 1 });

db.medicines.createIndex({ "name": 1 });
db.medicines.createIndex({ "category": 1 });
db.medicines.createIndex({ "manufacturer": 1 });
db.medicines.createIndex({ "isActive": 1 });

db.inventory.createIndex({ "medicine": 1 });
db.inventory.createIndex({ "organization": 1 });
db.inventory.createIndex({ "batchNumber": 1 });
db.inventory.createIndex({ "expiryDate": 1 });
db.inventory.createIndex({ "status": 1 });

db.orders.createIndex({ "orderNumber": 1 }, { unique: true });
db.orders.createIndex({ "buyer": 1 });
db.orders.createIndex({ "supplier": 1 });
db.orders.createIndex({ "status": 1 });
db.orders.createIndex({ "createdAt": 1 });

db.tracking.createIndex({ "order": 1 });
db.tracking.createIndex({ "trackingNumber": 1 }, { unique: true });
db.tracking.createIndex({ "status": 1 });
db.tracking.createIndex({ "updatedAt": 1 });

print('Database initialized successfully with indexes');