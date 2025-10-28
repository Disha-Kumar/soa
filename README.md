# Medicine Supply Chain Management Platform

A comprehensive SOA-based medicine supply chain management platform built with Node.js, Express, and MongoDB. This platform provides end-to-end tracking and management of pharmaceutical products from manufacturers to end consumers.

## 🚀 Features

### Core Functionality
- **User Management**: Multi-role authentication system (Admin, Supplier, Distributor, Pharmacy, Hospital)
- **Medicine Catalog**: Comprehensive medicine database with regulatory information
- **Inventory Management**: Real-time stock tracking with expiry monitoring
- **Order Management**: Complete order lifecycle from creation to delivery
- **Supply Chain Tracking**: Real-time shipment tracking with location updates
- **Role-based Access Control**: Secure access based on user roles and permissions

### Key Capabilities
- **Multi-tenant Architecture**: Organizations can manage their own data
- **Real-time Notifications**: Track inventory levels, expiry dates, and order status
- **Comprehensive Reporting**: Statistics and analytics for all modules
- **Secure Authentication**: JWT-based authentication with password hashing
- **Data Validation**: Comprehensive input validation using Joi
- **Error Handling**: Centralized error handling with detailed logging
- **API Documentation**: RESTful API with clear endpoint structure

## 🏗️ Architecture

This platform follows Service-Oriented Architecture (SOA) principles with the following services:

1. **User Management Service**: Authentication, authorization, user profiles
2. **Medicine Catalog Service**: Medicine information and regulatory data
3. **Inventory Management Service**: Stock levels, batch tracking, expiry monitoring
4. **Order Management Service**: Order processing, status tracking, fulfillment
5. **Supply Chain Tracking Service**: Shipment tracking, location updates, delivery status

## 🛠️ Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting
- **Password Hashing**: bcryptjs

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd medicine-supply-chain-basic
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/medicine-supply-chain
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3001
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

### 4. Start MongoDB
Make sure MongoDB is running on your system.

### 5. Initialize Database
```bash
npm run setup
```

This will create sample data including:
- Admin user
- Supplier user
- Pharmacy user
- Hospital user
- Sample medicines
- Sample inventory items

### 6. Start the Server
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### User Management
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user (Admin only)
- `DELETE /api/users/:id` - Deactivate user (Admin only)

### Medicine Catalog
- `GET /api/medicines` - Get all medicines
- `GET /api/medicines/:id` - Get medicine by ID
- `POST /api/medicines` - Create new medicine (Suppliers/Admin)
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine (soft delete)

### Inventory Management
- `GET /api/inventory` - Get inventory items
- `GET /api/inventory/:id` - Get inventory item by ID
- `POST /api/inventory` - Add inventory item
- `PUT /api/inventory/:id` - Update inventory item
- `DELETE /api/inventory/:id` - Delete inventory item
- `GET /api/inventory/stats/summary` - Get inventory statistics

### Order Management
- `GET /api/orders` - Get orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/status` - Update order status
- `PUT /api/orders/:id/cancel` - Cancel order
- `GET /api/orders/stats/summary` - Get order statistics

### Supply Chain Tracking
- `GET /api/tracking/:trackingNumber` - Get tracking information
- `POST /api/tracking/:trackingNumber/events` - Add tracking event
- `GET /api/tracking` - Get all tracking records (Admin/Suppliers)
- `PUT /api/tracking/:trackingNumber` - Update tracking information
- `GET /api/tracking/stats/summary` - Get tracking statistics

## 👥 User Roles

### Admin
- Full system access
- User management
- System configuration
- All reports and analytics

### Supplier
- Manage medicine catalog
- Manage inventory
- Process orders
- Update shipment tracking

### Distributor
- Manage inventory
- Create and manage orders
- Track shipments

### Pharmacy
- Manage inventory
- Create orders
- Track deliveries

### Hospital
- Manage inventory
- Create orders
- Track deliveries

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Rate Limiting**: Prevent API abuse
- **CORS Protection**: Cross-origin request security
- **Helmet Security**: Security headers
- **Input Validation**: Comprehensive data validation
- **Role-based Access**: Granular permission system

## 📊 Sample Data

The setup script creates sample data including:

### Users
- **Admin**: admin@example.com / admin123
- **Supplier**: supplier@example.com / supplier123
- **Pharmacy**: pharmacy@example.com / pharmacy123
- **Hospital**: hospital@example.com / hospital123

### Medicines
- Paracetamol 500mg (Analgesic)
- Amoxicillin 250mg (Antibiotic)
- Vitamin D3 1000IU (Supplement)

### Inventory Items
- Sample stock for each medicine with different organizations

## 🧪 Testing

Run the application and test the endpoints using tools like:
- Postman
- curl
- Thunder Client (VS Code extension)

Example login request:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

## 📝 Development

### Project Structure
```
medicine-supply-chain-basic/
├── models/           # Database models
├── routes/           # API routes
├── middleware/       # Custom middleware
├── utils/           # Utility functions
├── scripts/         # Setup and utility scripts
├── logs/            # Application logs
├── server.js        # Main application file
├── package.json     # Dependencies and scripts
└── README.md        # This file
```

### Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run setup` - Initialize database with sample data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation

## 🔄 Future Enhancements

- Real-time notifications with WebSocket
- Advanced analytics and reporting
- Mobile application support
- Integration with external logistics providers
- Blockchain integration for supply chain transparency
- AI-powered demand forecasting
- Multi-language support
- Advanced audit trails

---

**Note**: This is a basic version of the Medicine Supply Chain Management Platform. For production use, additional security measures, testing, and monitoring should be implemented.