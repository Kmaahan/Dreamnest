import { Router, Request, Response } from 'express';
import { body, validationResult, query } from 'express-validator';
import { executeQuery } from '../database/connection';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';
import { Property, PropertyFilters } from '../types';

const router = Router();

// Get all properties with filtering and pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('location').optional().trim(),
  query('minPrice').optional().isFloat({ min: 0 }).withMessage('Min price must be a positive number'),
  query('maxPrice').optional().isFloat({ min: 0 }).withMessage('Max price must be a positive number'),
  query('propertyType').optional().isIn(['house', 'apartment', 'condo', 'townhouse', 'land', 'commercial']),
  query('listingType').optional().isIn(['sale', 'rent']),
  query('bedrooms').optional().isInt({ min: 0 }).withMessage('Bedrooms must be a non-negative integer'),
  query('bathrooms').optional().isFloat({ min: 0 }).withMessage('Bathrooms must be a non-negative number'),
  query('featured').optional().isBoolean().withMessage('Featured must be a boolean'),
  query('status').optional().isIn(['active', 'pending', 'sold', 'rented']),
  query('sortBy').optional().isIn(['price', 'created_at', 'title']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['ASC', 'DESC']).withMessage('Sort order must be ASC or DESC')
], async (req: Request, res: Response) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 12,
      location,
      minPrice,
      maxPrice,
      propertyType,
      listingType,
      bedrooms,
      bathrooms,
      featured,
      status = 'active',
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    // Build WHERE clause
    let whereConditions = ['status = ?'];
    let params: any[] = [status];

    if (location) {
      whereConditions.push('(location LIKE ? OR city LIKE ? OR state LIKE ?)');
      const locationParam = `%${location}%`;
      params.push(locationParam, locationParam, locationParam);
    }

    if (minPrice) {
      whereConditions.push('price >= ?');
      params.push(minPrice);
    }

    if (maxPrice) {
      whereConditions.push('price <= ?');
      params.push(maxPrice);
    }

    if (propertyType) {
      whereConditions.push('property_type = ?');
      params.push(propertyType);
    }

    if (listingType) {
      whereConditions.push('listing_type = ?');
      params.push(listingType);
    }

    if (bedrooms) {
      whereConditions.push('bedrooms >= ?');
      params.push(bedrooms);
    }

    if (bathrooms) {
      whereConditions.push('bathrooms >= ?');
      params.push(bathrooms);
    }

    if (featured !== undefined) {
      whereConditions.push('featured = ?');
      params.push(featured);
    }

    const whereClause = whereConditions.join(' AND ');

    // Get total count
    const countResult = await executeQuery<any[]>(
      `SELECT COUNT(*) as total FROM properties WHERE ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // Get properties
    const properties = await executeQuery<Property[]>(
      `SELECT * FROM properties WHERE ${whereClause} ORDER BY ${sortBy} ${sortOrder} LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );

    // Parse JSON fields
    const parsedProperties = properties.map(property => ({
      ...property,
      images: property.images ? JSON.parse(property.images as any) : [],
      features: property.features ? JSON.parse(property.features as any) : [],
      amenities: property.amenities ? JSON.parse(property.amenities as any) : []
    }));

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      success: true,
      message: 'Properties retrieved successfully',
      data: parsedProperties,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      }
    });

  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve properties'
    });
  }
});

// Get featured properties
router.get('/featured', async (req: Request, res: Response) => {
  try {
    const properties = await executeQuery<Property[]>(
      'SELECT * FROM properties WHERE featured = true AND status = "active" ORDER BY created_at DESC LIMIT 6'
    );

    // Parse JSON fields
    const parsedProperties = properties.map(property => ({
      ...property,
      images: property.images ? JSON.parse(property.images as any) : [],
      features: property.features ? JSON.parse(property.features as any) : [],
      amenities: property.amenities ? JSON.parse(property.amenities as any) : []
    }));

    res.json({
      success: true,
      message: 'Featured properties retrieved successfully',
      data: parsedProperties
    });

  } catch (error) {
    console.error('Get featured properties error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve featured properties'
    });
  }
});

// Get single property by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const properties = await executeQuery<Property[]>(
      'SELECT * FROM properties WHERE id = ?',
      [id]
    );

    if (properties.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    const property = properties[0];

    // Parse JSON fields
    const parsedProperty = {
      ...property,
      images: property.images ? JSON.parse(property.images as any) : [],
      features: property.features ? JSON.parse(property.features as any) : [],
      amenities: property.amenities ? JSON.parse(property.amenities as any) : []
    };

    res.json({
      success: true,
      message: 'Property retrieved successfully',
      data: parsedProperty
    });

  } catch (error) {
    console.error('Get property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve property'
    });
  }
});

// Create new property (Admin only)
router.post('/', [
  authenticateToken,
  requireAdmin,
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').optional().trim(),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('location').trim().isLength({ min: 2, max: 200 }).withMessage('Location must be between 2 and 200 characters'),
  body('propertyType').isIn(['house', 'apartment', 'condo', 'townhouse', 'land', 'commercial']).withMessage('Invalid property type'),
  body('listingType').isIn(['sale', 'rent']).withMessage('Invalid listing type'),
  body('bedrooms').optional().isInt({ min: 0 }).withMessage('Bedrooms must be a non-negative integer'),
  body('bathrooms').optional().isFloat({ min: 0 }).withMessage('Bathrooms must be a non-negative number'),
  body('squareFeet').optional().isInt({ min: 0 }).withMessage('Square feet must be a non-negative integer'),
  body('yearBuilt').optional().isInt({ min: 1800, max: new Date().getFullYear() }).withMessage('Invalid year built'),
  body('images').optional().isArray().withMessage('Images must be an array'),
  body('features').optional().isArray().withMessage('Features must be an array'),
  body('amenities').optional().isArray().withMessage('Amenities must be an array'),
  body('latitude').optional().isFloat().withMessage('Latitude must be a valid number'),
  body('longitude').optional().isFloat().withMessage('Longitude must be a valid number'),
  body('featured').optional().isBoolean().withMessage('Featured must be a boolean')
], async (req: AuthRequest, res: Response) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = req.user!.id;
    const propertyData: Property = req.body;

    // Insert property
    const result = await executeQuery<any>(
      `INSERT INTO properties (
        title, description, price, location, address, city, state, zip_code, country,
        property_type, listing_type, bedrooms, bathrooms, square_feet, year_built,
        images, features, amenities, latitude, longitude, featured, user_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        propertyData.title,
        propertyData.description || null,
        propertyData.price,
        propertyData.location,
        propertyData.address || null,
        propertyData.city || null,
        propertyData.state || null,
        propertyData.zip_code || null,
        propertyData.country || 'USA',
        propertyData.property_type,
        propertyData.listing_type,
        propertyData.bedrooms || null,
        propertyData.bathrooms || null,
        propertyData.square_feet || null,
        propertyData.year_built || null,
        propertyData.images ? JSON.stringify(propertyData.images) : null,
        propertyData.features ? JSON.stringify(propertyData.features) : null,
        propertyData.amenities ? JSON.stringify(propertyData.amenities) : null,
        propertyData.latitude || null,
        propertyData.longitude || null,
        propertyData.featured || false,
        userId
      ]
    );

    const propertyId = result.insertId;

    // Get created property
    const properties = await executeQuery<Property[]>(
      'SELECT * FROM properties WHERE id = ?',
      [propertyId]
    );

    const property = properties[0];

    // Parse JSON fields
    const parsedProperty = {
      ...property,
      images: property.images ? JSON.parse(property.images as any) : [],
      features: property.features ? JSON.parse(property.features as any) : [],
      amenities: property.amenities ? JSON.parse(property.amenities as any) : []
    };

    res.status(201).json({
      success: true,
      message: 'Property created successfully',
      data: parsedProperty
    });

  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create property'
    });
  }
});

// Update property (Admin only)
router.put('/:id', [
  authenticateToken,
  requireAdmin,
  body('title').optional().trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').optional().trim(),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('location').optional().trim().isLength({ min: 2, max: 200 }).withMessage('Location must be between 2 and 200 characters'),
  body('propertyType').optional().isIn(['house', 'apartment', 'condo', 'townhouse', 'land', 'commercial']).withMessage('Invalid property type'),
  body('listingType').optional().isIn(['sale', 'rent']).withMessage('Invalid listing type'),
  body('status').optional().isIn(['active', 'pending', 'sold', 'rented']).withMessage('Invalid status'),
  body('featured').optional().isBoolean().withMessage('Featured must be a boolean')
], async (req: AuthRequest, res: Response) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const updateData = req.body;

    // Check if property exists
    const existingProperties = await executeQuery<Property[]>(
      'SELECT id FROM properties WHERE id = ?',
      [id]
    );

    if (existingProperties.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Build update query dynamically
    const updateFields: string[] = [];
    const updateParams: any[] = [];

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        updateFields.push(`${key} = ?`);
        updateParams.push(updateData[key]);
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    updateParams.push(id);

    // Update property
    await executeQuery(
      `UPDATE properties SET ${updateFields.join(', ')} WHERE id = ?`,
      updateParams
    );

    // Get updated property
    const properties = await executeQuery<Property[]>(
      'SELECT * FROM properties WHERE id = ?',
      [id]
    );

    const property = properties[0];

    // Parse JSON fields
    const parsedProperty = {
      ...property,
      images: property.images ? JSON.parse(property.images as any) : [],
      features: property.features ? JSON.parse(property.features as any) : [],
      amenities: property.amenities ? JSON.parse(property.amenities as any) : []
    };

    res.json({
      success: true,
      message: 'Property updated successfully',
      data: parsedProperty
    });

  } catch (error) {
    console.error('Update property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update property'
    });
  }
});

// Delete property (Admin only)
router.delete('/:id', [authenticateToken, requireAdmin], async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if property exists
    const existingProperties = await executeQuery<Property[]>(
      'SELECT id FROM properties WHERE id = ?',
      [id]
    );

    if (existingProperties.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Delete property
    await executeQuery('DELETE FROM properties WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Property deleted successfully'
    });

  } catch (error) {
    console.error('Delete property error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete property'
    });
  }
});

export default router;
