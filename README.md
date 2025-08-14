# DreamNest - Real Estate Website

A full-stack real estate web application built with React, Node.js, Express, and MySQL. Users can browse, search, and filter property listings, while admins can manage listings and user inquiries.

## 🚀 Features

### Frontend (React + TypeScript)
- **Modern UI/UX** with Tailwind CSS and Framer Motion animations
- **Responsive Design** that works on all devices
- **Property Search & Filtering** by location, price, type, bedrooms, etc.
- **Property Details** with image galleries and contact forms
- **User Authentication** with JWT tokens
- **Admin Dashboard** for property and user management
- **Real-time Notifications** with toast messages

### Backend (Node.js + Express + TypeScript)
- **RESTful API** with proper error handling and validation
- **JWT Authentication** with role-based access control
- **MySQL Database** with optimized queries and relationships
- **Rate Limiting** and security middleware
- **File Upload** support for property images
- **Comprehensive API** for all CRUD operations

### Database (MySQL)
- **Users Table** - Authentication and user management
- **Properties Table** - Property listings with detailed information
- **Inquiries Table** - User inquiries and contact forms
- **Optimized Indexes** for fast search and filtering

## 🛠 Tech Stack

### Frontend
- React 18 with TypeScript
- React Router for navigation
- React Query for state management
- Tailwind CSS for styling
- Framer Motion for animations
- React Hook Form for form handling
- React Hot Toast for notifications

### Backend
- Node.js with Express
- TypeScript for type safety
- MySQL2 for database operations
- JWT for authentication
- bcryptjs for password hashing
- express-validator for input validation
- helmet for security headers
- cors for cross-origin requests

### Database
- MySQL 8.0+
- Optimized schema with proper relationships
- Indexes for performance
- JSON fields for flexible data storage

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MySQL** (v8.0 or higher)
- **npm** or **yarn**

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd dreamnest
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (frontend + backend)
npm run install-all
```

### 3. Database Setup

1. **Create MySQL Database**
   ```sql
   CREATE DATABASE dreamnest_db;
   ```

2. **Configure Environment Variables**
   ```bash
   # Copy the example environment file
   cp backend/env.example backend/.env
   ```

3. **Update the .env file with your database credentials:**
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_NAME=dreamnest_db
   JWT_SECRET=your_jwt_secret_key_here
   ```

4. **Run Database Setup**
   ```bash
   npm run setup-db
   ```

### 4. Start the Application

```bash
# Start both frontend and backend in development mode
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 📁 Project Structure

```
dreamnest/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── database/       # Database connection and setup
│   │   ├── middleware/     # Express middleware
│   │   ├── routes/         # API routes
│   │   ├── types/          # TypeScript interfaces
│   │   └── index.ts        # Main server file
│   ├── package.json
│   └── tsconfig.json
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   └── App.tsx         # Main app component
│   ├── package.json
│   └── tailwind.config.js
├── package.json            # Root package.json
└── README.md
```

## 🔧 Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend
- `npm run server` - Start only the backend
- `npm run client` - Start only the frontend
- `npm run install-all` - Install all dependencies
- `npm run setup-db` - Setup database and sample data

### Backend
- `npm run dev` - Start development server with nodemon
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run setup-db` - Setup database tables and sample data

### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests

## 🔐 Default Admin Account

After running the database setup, you'll have a default admin account:

- **Email**: admin@dreamnest.com
- **Password**: admin123

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update user profile

### Properties
- `GET /api/properties` - Get all properties with filtering
- `GET /api/properties/featured` - Get featured properties
- `GET /api/properties/:id` - Get single property
- `POST /api/properties` - Create property (Admin only)
- `PUT /api/properties/:id` - Update property (Admin only)
- `DELETE /api/properties/:id` - Delete property (Admin only)

### Inquiries
- `POST /api/inquiries` - Submit property inquiry
- `GET /api/inquiries/my-inquiries` - Get user's inquiries
- `GET /api/inquiries` - Get all inquiries (Admin only)
- `PUT /api/inquiries/:id/status` - Update inquiry status (Admin only)

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id/role` - Update user role
- `DELETE /api/users/:id` - Delete user

## 🎨 Customization

### Styling
The application uses Tailwind CSS with a custom color scheme. You can modify the colors in `frontend/tailwind.config.js`:

```javascript
colors: {
  primary: {
    50: '#f0f9ff',
    // ... other shades
  },
  secondary: {
    50: '#f8fafc',
    // ... other shades
  },
  accent: {
    50: '#fefce8',
    // ... other shades
  }
}
```

### Database Schema
The database schema is defined in `backend/src/database/setup.ts`. You can modify the tables and add new fields as needed.

## 🚀 Deployment

### Backend Deployment
1. Build the TypeScript code: `npm run build`
2. Set production environment variables
3. Deploy to your preferred hosting service (Heroku, AWS, etc.)

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy the `build` folder to your hosting service
3. Update the API base URL in production

### Database Deployment
1. Set up a MySQL database on your hosting service
2. Run the database setup script
3. Update the database connection settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

## 🎯 Roadmap

- [ ] Add property image upload functionality
- [ ] Implement advanced search filters
- [ ] Add property comparison feature
- [ ] Create mobile app
- [ ] Add payment integration
- [ ] Implement real-time chat
- [ ] Add property analytics dashboard

---

**DreamNest** - Find your perfect home! 🏠✨
