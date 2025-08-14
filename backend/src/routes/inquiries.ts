import { Router, Request, Response } from 'express';
import { body, validationResult, query } from 'express-validator';
import { executeQuery } from '../database/connection';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';
import { Inquiry } from '../types';

const router = Router();

// Submit inquiry for a property
router.post('/', [
  body('propertyId').isInt({ min: 1 }).withMessage('Property ID must be a positive integer'),
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
  body('message').trim().isLength({ min: 10, max: 1000 }).withMessage('Message must be between 10 and 1000 characters')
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

    const { propertyId, name, email, phone, message } = req.body;
    const userId = (req as AuthRequest).user?.id || null;

    // Check if property exists
    const properties = await executeQuery<any[]>(
      'SELECT id, title FROM properties WHERE id = ? AND status = "active"',
      [propertyId]
    );

    if (properties.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Property not found or not available'
      });
    }

    // Create inquiry
    const result = await executeQuery<any>(
      'INSERT INTO inquiries (user_id, property_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, propertyId, name, email, phone || null, message]
    );

    const inquiryId = result.insertId;

    // Get created inquiry
    const inquiries = await executeQuery<Inquiry[]>(
      'SELECT * FROM inquiries WHERE id = ?',
      [inquiryId]
    );

    res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully',
      data: inquiries[0]
    });

  } catch (error) {
    console.error('Submit inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit inquiry'
    });
  }
});

// Get user's inquiries (authenticated users)
router.get('/my-inquiries', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const inquiries = await executeQuery<any[]>(
      `SELECT i.*, p.title as property_title, p.price, p.location 
       FROM inquiries i 
       JOIN properties p ON i.property_id = p.id 
       WHERE i.user_id = ? 
       ORDER BY i.created_at DESC`,
      [userId]
    );

    res.json({
      success: true,
      message: 'Inquiries retrieved successfully',
      data: inquiries
    });

  } catch (error) {
    console.error('Get user inquiries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve inquiries'
    });
  }
});

// Get all inquiries (Admin only)
router.get('/', [
  requireAdmin,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('status').optional().isIn(['pending', 'contacted', 'viewed', 'closed']).withMessage('Invalid status'),
  query('propertyId').optional().isInt({ min: 1 }).withMessage('Property ID must be a positive integer')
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

    const {
      page = 1,
      limit = 20,
      status,
      propertyId
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    // Build WHERE clause
    let whereConditions: string[] = [];
    let params: any[] = [];

    if (status) {
      whereConditions.push('i.status = ?');
      params.push(status);
    }

    if (propertyId) {
      whereConditions.push('i.property_id = ?');
      params.push(propertyId);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countResult = await executeQuery<any[]>(
      `SELECT COUNT(*) as total FROM inquiries i ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // Get inquiries with property details
    const inquiries = await executeQuery<any[]>(
      `SELECT i.*, p.title as property_title, p.price, p.location, p.images,
              u.name as user_name, u.email as user_email
       FROM inquiries i 
       JOIN properties p ON i.property_id = p.id 
       LEFT JOIN users u ON i.user_id = u.id 
       ${whereClause}
       ORDER BY i.created_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );

    // Parse property images
    const parsedInquiries = inquiries.map(inquiry => ({
      ...inquiry,
      property_images: inquiry.images ? JSON.parse(inquiry.images) : []
    }));

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      success: true,
      message: 'Inquiries retrieved successfully',
      data: parsedInquiries,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      }
    });

  } catch (error) {
    console.error('Get inquiries error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve inquiries'
    });
  }
});

// Get single inquiry (Admin only)
router.get('/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const inquiries = await executeQuery<any[]>(
      `SELECT i.*, p.title as property_title, p.price, p.location, p.description, p.images,
              u.name as user_name, u.email as user_email, u.phone as user_phone
       FROM inquiries i 
       JOIN properties p ON i.property_id = p.id 
       LEFT JOIN users u ON i.user_id = u.id 
       WHERE i.id = ?`,
      [id]
    );

    if (inquiries.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    const inquiry = inquiries[0];

    // Parse property images
    const parsedInquiry = {
      ...inquiry,
      property_images: inquiry.images ? JSON.parse(inquiry.images) : []
    };

    res.json({
      success: true,
      message: 'Inquiry retrieved successfully',
      data: parsedInquiry
    });

  } catch (error) {
    console.error('Get inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve inquiry'
    });
  }
});

// Update inquiry status (Admin only)
router.put('/:id/status', [
  requireAdmin,
  body('status').isIn(['pending', 'contacted', 'viewed', 'closed']).withMessage('Invalid status')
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
    const { status } = req.body;

    // Check if inquiry exists
    const existingInquiries = await executeQuery<Inquiry[]>(
      'SELECT id FROM inquiries WHERE id = ?',
      [id]
    );

    if (existingInquiries.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // Update inquiry status
    await executeQuery(
      'UPDATE inquiries SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    // Get updated inquiry
    const inquiries = await executeQuery<Inquiry[]>(
      'SELECT * FROM inquiries WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Inquiry status updated successfully',
      data: inquiries[0]
    });

  } catch (error) {
    console.error('Update inquiry status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update inquiry status'
    });
  }
});

// Delete inquiry (Admin only)
router.delete('/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if inquiry exists
    const existingInquiries = await executeQuery<Inquiry[]>(
      'SELECT id FROM inquiries WHERE id = ?',
      [id]
    );

    if (existingInquiries.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found'
      });
    }

    // Delete inquiry
    await executeQuery('DELETE FROM inquiries WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Inquiry deleted successfully'
    });

  } catch (error) {
    console.error('Delete inquiry error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete inquiry'
    });
  }
});

// Get inquiry statistics (Admin only)
router.get('/stats/overview', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    // Get total inquiries
    const totalResult = await executeQuery<any[]>(
      'SELECT COUNT(*) as total FROM inquiries'
    );
    const total = totalResult[0].total;

    // Get inquiries by status
    const statusResult = await executeQuery<any[]>(
      'SELECT status, COUNT(*) as count FROM inquiries GROUP BY status'
    );

    // Get recent inquiries (last 7 days)
    const recentResult = await executeQuery<any[]>(
      'SELECT COUNT(*) as count FROM inquiries WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );
    const recent = recentResult[0].count;

    // Get inquiries by property
    const propertyResult = await executeQuery<any[]>(
      `SELECT p.title, COUNT(i.id) as inquiry_count 
       FROM properties p 
       LEFT JOIN inquiries i ON p.id = i.property_id 
       GROUP BY p.id, p.title 
       ORDER BY inquiry_count DESC 
       LIMIT 10`
    );

    res.json({
      success: true,
      message: 'Inquiry statistics retrieved successfully',
      data: {
        total,
        byStatus: statusResult,
        recent,
        topProperties: propertyResult
      }
    });

  } catch (error) {
    console.error('Get inquiry stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve inquiry statistics'
    });
  }
});

export default router;
