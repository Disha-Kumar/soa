# API Documentation - Medicine Supply Chain Management Platform

## Overview

This document provides comprehensive API documentation for the SOA-based Medicine Supply Chain Management Platform. The API follows RESTful principles and uses JSON for data exchange.

## Base URL

```
Production: https://your-domain.com/api
Development: http://localhost:3000/api
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Getting a Token

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "role": "admin",
      "organization": {
        "name": "Healthcare Corp",
        "type": "hospital"
      }
    }
  }
}
```

## Error Handling

All API endpoints return consistent error responses:

```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

- General API: 100 requests per 15 minutes
- Authentication: 5 login attempts per minute
- File uploads: 10 requests per minute

## Endpoints

### System Health

#### Get System Health
```http
GET /health
```

Response:
```json
{
  "status": "OK",
  "timestamp": "2024-10-28T10:30:00.000Z",
  "uptime": 3600,
  "version": "1.0.0",
  "environment": "production"
}
```

### Authentication

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "supplier",
  "organization": {
    "name": "Medical Supplies Inc",
    "type": "supplier",
    "address": "123 Medical St",
    "phone": "+1234567890"
  }
}
```

#### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

### User Management

#### Get All Users
```http
GET /api/users
Authorization: Bearer <token>
```

Query Parameters:
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `role` (string): Filter by role
- `organization` (string): Filter by organization
- `search` (string): Search by name or email

#### Get User by ID
```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Update User
```http
PUT /api/users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "role": "admin"
}
```

#### Delete User
```http
DELETE /api/users/:id
Authorization: Bearer <token>
```

### Medicine Management

#### Get All Medicines
```http
GET /api/medicines
Authorization: Bearer <token>
```

Query Parameters:
- `page` (number): Page number
- `limit` (number): Items per page
- `category` (string): Filter by category
- `manufacturer` (string): Filter by manufacturer
- `search` (string): Search by name or description

Response:
```json
{
  "success": true,
  "data": {
    "medicines": [
      {
        "id": "medicine_id",
        "name": "Paracetamol",
        "genericName": "Acetaminophen",
        "category": "Analgesic",
        "manufacturer": "PharmaCorp",
        "description": "Pain reliever and fever reducer",
        "dosageForm": "Tablet",
        "strength": "500mg",
        "packSize": 20,
        "unit": "tablets",
        "requiresPrescription": false,
        "storageConditions": "Store at room temperature",
        "isActive": true,
        "createdAt": "2024-10-28T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "pages": 5
    }
  }
}
```

#### Get Medicine by ID
```http
GET /api/medicines/:id
Authorization: Bearer <token>
```

#### Create Medicine
```http
POST /api/medicines
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Aspirin",
  "genericName": "Acetylsalicylic acid",
  "category": "Analgesic",
  "manufacturer": "MediCorp",
  "description": "Pain reliever and anti-inflammatory",
  "dosageForm": "Tablet",
  "strength": "325mg",
  "packSize": 30,
  "unit": "tablets",
  "requiresPrescription": false,
  "storageConditions": "Store in cool, dry place"
}
```

#### Update Medicine
```http
PUT /api/medicines/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Medicine Name",
  "description": "Updated description"
}
```

#### Delete Medicine
```http
DELETE /api/medicines/:id
Authorization: Bearer <token>
```

### Inventory Management

#### Get Inventory
```http
GET /api/inventory
Authorization: Bearer <token>
```

Query Parameters:
- `page` (number): Page number
- `limit` (number): Items per page
- `medicine` (string): Filter by medicine ID
- `organization` (string): Filter by organization
- `status` (string): Filter by status (available, low_stock, expired, reserved)
- `expiring_soon` (boolean): Filter items expiring within 30 days

Response:
```json
{
  "success": true,
  "data": {
    "inventory": [
      {
        "id": "inventory_id",
        "medicine": {
          "id": "medicine_id",
          "name": "Paracetamol",
          "category": "Analgesic"
        },
        "organization": {
          "id": "org_id",
          "name": "City Hospital"
        },
        "quantity": 500,
        "unit": "tablets",
        "batchNumber": "BATCH001",
        "manufacturingDate": "2024-01-15T00:00:00.000Z",
        "expiryDate": "2026-01-15T00:00:00.000Z",
        "costPrice": 0.50,
        "sellingPrice": 1.00,
        "supplier": "MediSupply Co",
        "location": "Warehouse A, Shelf 12",
        "status": "available",
        "alerts": [],
        "createdAt": "2024-10-28T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "pages": 10
    }
  }
}
```

#### Get Inventory Item by ID
```http
GET /api/inventory/:id
Authorization: Bearer <token>
```

#### Create Inventory Item
```http
POST /api/inventory
Authorization: Bearer <token>
Content-Type: application/json

{
  "medicine": "medicine_id",
  "quantity": 1000,
  "unit": "tablets",
  "batchNumber": "BATCH002",
  "manufacturingDate": "2024-02-01",
  "expiryDate": "2026-02-01",
  "costPrice": 0.45,
  "sellingPrice": 0.95,
  "supplier": "PharmSupply Ltd",
  "location": "Warehouse B, Shelf 5"
}
```

#### Update Inventory Item
```http
PUT /api/inventory/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 800,
  "location": "Warehouse A, Shelf 15"
}
```

#### Delete Inventory Item
```http
DELETE /api/inventory/:id
Authorization: Bearer <token>
```

#### Get Inventory Alerts
```http
GET /api/inventory/alerts
Authorization: Bearer <token>
```

#### Get Inventory Reports
```http
GET /api/inventory/reports
Authorization: Bearer <token>
```

Query Parameters:
- `type` (string): Report type (stock_levels, expiry, low_stock, value)
- `start_date` (date): Start date for report
- `end_date` (date): End date for report
- `organization` (string): Filter by organization

### Order Management

#### Get Orders
```http
GET /api/orders
Authorization: Bearer <token>
```

Query Parameters:
- `page` (number): Page number
- `limit` (number): Items per page
- `status` (string): Filter by status
- `buyer` (string): Filter by buyer organization
- `supplier` (string): Filter by supplier organization
- `start_date` (date): Filter orders from date
- `end_date` (date): Filter orders to date

Response:
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": "order_id",
        "orderNumber": "ORD-2024-001",
        "buyer": {
          "id": "buyer_id",
          "name": "City Hospital",
          "type": "hospital"
        },
        "supplier": {
          "id": "supplier_id",
          "name": "MediSupply Co",
          "type": "supplier"
        },
        "items": [
          {
            "medicine": {
              "id": "medicine_id",
              "name": "Paracetamol"
            },
            "quantity": 1000,
            "unit": "tablets",
            "unitPrice": 0.95,
            "totalPrice": 950.00
          }
        ],
        "totalAmount": 950.00,
        "currency": "USD",
        "status": "pending",
        "priority": "normal",
        "deliveryAddress": "123 Hospital St, Medical City",
        "expectedDeliveryDate": "2024-11-05T00:00:00.000Z",
        "notes": "Urgent order for emergency stock",
        "createdAt": "2024-10-28T10:30:00.000Z",
        "updatedAt": "2024-10-28T10:30:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  }
}
```

#### Get Order by ID
```http
GET /api/orders/:id
Authorization: Bearer <token>
```

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "supplier": "supplier_id",
  "items": [
    {
      "medicine": "medicine_id",
      "quantity": 500,
      "unitPrice": 1.00
    }
  ],
  "priority": "high",
  "deliveryAddress": "456 Medical Ave, Health City",
  "expectedDeliveryDate": "2024-11-10",
  "notes": "Rush order needed for patient care"
}
```

#### Update Order
```http
PUT /api/orders/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "approved",
  "notes": "Order approved by procurement manager"
}
```

#### Cancel Order
```http
DELETE /api/orders/:id
Authorization: Bearer <token>
```

#### Get Order Reports
```http
GET /api/orders/reports
Authorization: Bearer <token>
```

### Supply Chain Tracking

#### Get Tracking Information
```http
GET /api/tracking
Authorization: Bearer <token>
```

Query Parameters:
- `order` (string): Filter by order ID
- `tracking_number` (string): Filter by tracking number
- `status` (string): Filter by status
- `carrier` (string): Filter by carrier

Response:
```json
{
  "success": true,
  "data": {
    "tracking": [
      {
        "id": "tracking_id",
        "order": {
          "id": "order_id",
          "orderNumber": "ORD-2024-001"
        },
        "trackingNumber": "TRK123456789",
        "carrier": "FastDelivery Express",
        "status": "in_transit",
        "currentLocation": "Distribution Center - Central",
        "estimatedDelivery": "2024-11-05T14:00:00.000Z",
        "history": [
          {
            "status": "picked_up",
            "location": "Supplier Warehouse",
            "timestamp": "2024-11-01T09:00:00.000Z",
            "description": "Package picked up from supplier"
          },
          {
            "status": "in_transit",
            "location": "Distribution Center - Central",
            "timestamp": "2024-11-02T15:30:00.000Z",
            "description": "Package arrived at distribution center"
          }
        ],
        "environmentalData": {
          "temperature": {
            "current": 22.5,
            "min": 20.0,
            "max": 25.0,
            "unit": "celsius"
          },
          "humidity": {
            "current": 45,
            "min": 40,
            "max": 60,
            "unit": "percent"
          }
        },
        "createdAt": "2024-11-01T09:00:00.000Z",
        "updatedAt": "2024-11-02T15:30:00.000Z"
      }
    ]
  }
}
```

#### Get Tracking by ID
```http
GET /api/tracking/:id
Authorization: Bearer <token>
```

#### Create Tracking Entry
```http
POST /api/tracking
Authorization: Bearer <token>
Content-Type: application/json

{
  "order": "order_id",
  "carrier": "FastDelivery Express",
  "estimatedDelivery": "2024-11-10T14:00:00.000Z"
}
```

#### Update Tracking Status
```http
PUT /api/tracking/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "delivered",
  "currentLocation": "City Hospital - Receiving Dock",
  "environmentalData": {
    "temperature": 23.0,
    "humidity": 42
  },
  "notes": "Package delivered successfully"
}
```

## WebSocket Events

The platform supports real-time updates via WebSocket connections.

### Connection
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Events

#### Inventory Updates
```javascript
socket.on('inventory:updated', (data) => {
  console.log('Inventory updated:', data);
});

socket.on('inventory:low_stock', (data) => {
  console.log('Low stock alert:', data);
});

socket.on('inventory:expired', (data) => {
  console.log('Expired items:', data);
});
```

#### Order Updates
```javascript
socket.on('order:status_changed', (data) => {
  console.log('Order status changed:', data);
});

socket.on('order:created', (data) => {
  console.log('New order created:', data);
});
```

#### Tracking Updates
```javascript
socket.on('tracking:location_updated', (data) => {
  console.log('Tracking location updated:', data);
});

socket.on('tracking:delivered', (data) => {
  console.log('Package delivered:', data);
});
```

## Data Models

### User
```json
{
  "id": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "role": "admin|supplier|buyer|viewer",
  "organization": {
    "id": "string",
    "name": "string",
    "type": "hospital|pharmacy|supplier|distributor",
    "address": "string",
    "phone": "string"
  },
  "permissions": ["string"],
  "isActive": "boolean",
  "lastLogin": "date",
  "createdAt": "date",
  "updatedAt": "date"
}
```

### Medicine
```json
{
  "id": "string",
  "name": "string",
  "genericName": "string",
  "category": "string",
  "manufacturer": "string",
  "description": "string",
  "dosageForm": "string",
  "strength": "string",
  "packSize": "number",
  "unit": "string",
  "requiresPrescription": "boolean",
  "storageConditions": "string",
  "isActive": "boolean",
  "createdAt": "date",
  "updatedAt": "date"
}
```

### Inventory
```json
{
  "id": "string",
  "medicine": "Medicine",
  "organization": "Organization",
  "quantity": "number",
  "unit": "string",
  "batchNumber": "string",
  "manufacturingDate": "date",
  "expiryDate": "date",
  "costPrice": "number",
  "sellingPrice": "number",
  "supplier": "string",
  "location": "string",
  "status": "available|low_stock|expired|reserved",
  "alerts": ["string"],
  "createdAt": "date",
  "updatedAt": "date"
}
```

### Order
```json
{
  "id": "string",
  "orderNumber": "string",
  "buyer": "Organization",
  "supplier": "Organization",
  "items": [
    {
      "medicine": "Medicine",
      "quantity": "number",
      "unit": "string",
      "unitPrice": "number",
      "totalPrice": "number"
    }
  ],
  "totalAmount": "number",
  "currency": "string",
  "status": "draft|pending|approved|rejected|shipped|delivered|cancelled",
  "priority": "low|normal|high|urgent",
  "deliveryAddress": "string",
  "expectedDeliveryDate": "date",
  "notes": "string",
  "createdAt": "date",
  "updatedAt": "date"
}
```

### Tracking
```json
{
  "id": "string",
  "order": "Order",
  "trackingNumber": "string",
  "carrier": "string",
  "status": "pending|picked_up|in_transit|out_for_delivery|delivered|exception",
  "currentLocation": "string",
  "estimatedDelivery": "date",
  "history": [
    {
      "status": "string",
      "location": "string",
      "timestamp": "date",
      "description": "string"
    }
  ],
  "environmentalData": {
    "temperature": {
      "current": "number",
      "min": "number",
      "max": "number",
      "unit": "string"
    },
    "humidity": {
      "current": "number",
      "min": "number",
      "max": "number",
      "unit": "string"
    }
  },
  "createdAt": "date",
  "updatedAt": "date"
}
```

## SDK Examples

### JavaScript/Node.js
```javascript
const axios = require('axios');

class MedicineSupplyChainAPI {
  constructor(baseURL, token) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async getMedicines(params = {}) {
    const response = await this.client.get('/medicines', { params });
    return response.data;
  }

  async createOrder(orderData) {
    const response = await this.client.post('/orders', orderData);
    return response.data;
  }

  async getTracking(orderId) {
    const response = await this.client.get(`/tracking?order=${orderId}`);
    return response.data;
  }
}

// Usage
const api = new MedicineSupplyChainAPI('http://localhost:3000/api', 'your-token');
const medicines = await api.getMedicines({ category: 'Analgesic' });
```

### Python
```python
import requests

class MedicineSupplyChainAPI:
    def __init__(self, base_url, token):
        self.base_url = base_url
        self.headers = {
            'Authorization': f'Bearer {token}',
            'Content-Type': 'application/json'
        }
    
    def get_medicines(self, params=None):
        response = requests.get(f'{self.base_url}/medicines', 
                              headers=self.headers, params=params)
        return response.json()
    
    def create_order(self, order_data):
        response = requests.post(f'{self.base_url}/orders', 
                               json=order_data, headers=self.headers)
        return response.json()

# Usage
api = MedicineSupplyChainAPI('http://localhost:3000/api', 'your-token')
medicines = api.get_medicines({'category': 'Analgesic'})
```

## Testing

Use the provided test credentials:
- Admin: `admin@example.com` / any password
- Supplier: `supplier@example.com` / any password

## Support

For API support and questions:
1. Check this documentation
2. Review the main README.md
3. Create an issue in the repository
4. Contact the development team