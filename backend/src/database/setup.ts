import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function setupDatabase() {
  const connection = await mysql.createConnection(dbConfig);
  
  try {
    console.log('🚀 Setting up DreamNest database...');
    
    // Create database if it doesn't exist
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'dreamnest_db'}`);
    await connection.execute(`USE ${process.env.DB_NAME || 'dreamnest_db'}`);
    
    console.log('✅ Database created/selected successfully');
    
    // Create users table
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('user', 'admin') DEFAULT 'user',
        phone VARCHAR(20),
        avatar VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    // Create properties table
    const createPropertiesTable = `
      CREATE TABLE IF NOT EXISTS properties (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        price DECIMAL(12,2) NOT NULL,
        location VARCHAR(200) NOT NULL,
        address TEXT,
        city VARCHAR(100),
        state VARCHAR(100),
        zip_code VARCHAR(20),
        country VARCHAR(100) DEFAULT 'USA',
        property_type ENUM('house', 'apartment', 'condo', 'townhouse', 'land', 'commercial') NOT NULL,
        listing_type ENUM('sale', 'rent') NOT NULL,
        bedrooms INT,
        bathrooms DECIMAL(3,1),
        square_feet INT,
        year_built INT,
        images JSON,
        features JSON,
        amenities JSON,
        latitude DECIMAL(10,8),
        longitude DECIMAL(11,8),
        status ENUM('active', 'pending', 'sold', 'rented') DEFAULT 'active',
        featured BOOLEAN DEFAULT FALSE,
        user_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_location (location),
        INDEX idx_price (price),
        INDEX idx_property_type (property_type),
        INDEX idx_listing_type (listing_type),
        INDEX idx_status (status),
        INDEX idx_featured (featured),
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    // Create inquiries table
    const createInquiriesTable = `
      CREATE TABLE IF NOT EXISTS inquiries (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT,
        property_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        message TEXT NOT NULL,
        status ENUM('pending', 'contacted', 'viewed', 'closed') DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
        INDEX idx_property_id (property_id),
        INDEX idx_user_id (user_id),
        INDEX idx_status (status),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    // Execute table creation
    await connection.execute(createUsersTable);
    console.log('✅ Users table created');
    
    await connection.execute(createPropertiesTable);
    console.log('✅ Properties table created');
    
    await connection.execute(createInquiriesTable);
    console.log('✅ Inquiries table created');
    
    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const createAdminUser = `
      INSERT IGNORE INTO users (name, email, password, role) 
      VALUES ('Admin User', 'admin@dreamnest.com', ?, 'admin')
    `;
    
    await connection.execute(createAdminUser, [hashedPassword]);
    console.log('✅ Admin user created (email: admin@dreamnest.com, password: admin123)');
    
    // Insert sample properties
    const sampleProperties = [
      {
        title: 'Modern Downtown Apartment',
        description: 'Beautiful 2-bedroom apartment in the heart of downtown with stunning city views.',
        price: 450000,
        location: 'Downtown',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zip_code: '10001',
        property_type: 'apartment',
        listing_type: 'sale',
        bedrooms: 2,
        bathrooms: 2,
        square_feet: 1200,
        year_built: 2020,
        images: JSON.stringify([
          'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
        ]),
        features: JSON.stringify(['Balcony', 'Gym', 'Pool', 'Parking']),
        amenities: JSON.stringify(['Central AC', 'Dishwasher', 'Hardwood Floors']),
        latitude: 40.7589,
        longitude: -73.9851,
        featured: true
      },
      {
        title: 'Family Home with Garden',
        description: 'Spacious 4-bedroom family home with a beautiful garden and modern amenities.',
        price: 750000,
        location: 'Suburbs',
        address: '456 Oak Ave',
        city: 'Los Angeles',
        state: 'CA',
        zip_code: '90210',
        property_type: 'house',
        listing_type: 'sale',
        bedrooms: 4,
        bathrooms: 3.5,
        square_feet: 2800,
        year_built: 2018,
        images: JSON.stringify([
          'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800',
          'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800'
        ]),
        features: JSON.stringify(['Garden', 'Garage', 'Fireplace', 'Deck']),
        amenities: JSON.stringify(['Central AC', 'Kitchen Island', 'Walk-in Closet']),
        latitude: 34.0522,
        longitude: -118.2437,
        featured: true
      },
      {
        title: 'Luxury Condo for Rent',
        description: 'Premium 1-bedroom condo available for rent with luxury amenities.',
        price: 2500,
        location: 'Uptown',
        address: '789 Luxury Blvd',
        city: 'Miami',
        state: 'FL',
        zip_code: '33101',
        property_type: 'condo',
        listing_type: 'rent',
        bedrooms: 1,
        bathrooms: 1,
        square_feet: 900,
        year_built: 2022,
        images: JSON.stringify([
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800',
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
        ]),
        features: JSON.stringify(['Ocean View', 'Gym', 'Pool', 'Concierge']),
        amenities: JSON.stringify(['Central AC', 'Balcony', 'Modern Appliances']),
        latitude: 25.7617,
        longitude: -80.1918,
        featured: true
      }
    ];
    
    for (const property of sampleProperties) {
      const insertProperty = `
        INSERT INTO properties (
          title, description, price, location, address, city, state, zip_code,
          property_type, listing_type, bedrooms, bathrooms, square_feet, year_built,
          images, features, amenities, latitude, longitude, featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      await connection.execute(insertProperty, [
        property.title, property.description, property.price, property.location,
        property.address, property.city, property.state, property.zip_code,
        property.property_type, property.listing_type, property.bedrooms,
        property.bathrooms, property.square_feet, property.year_built,
        property.images, property.features, property.amenities,
        property.latitude, property.longitude, property.featured
      ]);
    }
    
    console.log('✅ Sample properties inserted');
    console.log('🎉 Database setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase()
    .then(() => {
      console.log('✅ Database setup completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Database setup failed:', error);
      process.exit(1);
    });
}

export default setupDatabase;
