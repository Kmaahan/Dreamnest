import { Router, Request, Response } from 'express';
import { body, validationResult, query } from 'express-validator';
import { executeQuery } from '../database/connection';
import { authenticateToken, requireAdmin, AuthRequest } from '../middleware/auth';
import { User } from '../types';

const router = Router();

// Get all users (Admin only)
router.get('/', [
  requireAdmin,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('role').optional().isIn(['user', 'admin']).withMessage('Invalid role'),
  query('search').optional().trim()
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
      role,
      search
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    // Build WHERE clause
    let whereConditions: string[] = [];
    let params: any[] = [];

    if (role) {
      whereConditions.push('role = ?');
      params.push(role);
    }

    if (search) {
      whereConditions.push('(name LIKE ? OR email LIKE ?)');
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countResult = await executeQuery<any[]>(
      `SELECT COUNT(*) as total FROM users ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // Get users (excluding passwords)
    const users = await executeQuery<User[]>(
      `SELECT id, name, email, role, phone, avatar, created_at, updated_at 
       FROM users ${whereClause} 
       ORDER BY created_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );

    const totalPages = Math.ceil(total / Number(limit));

    res.json({
      success: true,
      message: 'Users retrieved successfully',
      data: users,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages
      }
    });

  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve users'
    });
  }
});

// Get single user (Admin only)
router.get('/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const users = await executeQuery<User[]>(
      'SELECT id, name, email, role, phone, avatar, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User retrieved successfully',
      data: users[0]
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user'
    });
  }
});

// Update user role (Admin only)
router.put('/:id/role', [
  requireAdmin,
  body('role').isIn(['user', 'admin']).withMessage('Role must be either user or admin')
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
    const { role } = req.body;

    // Prevent admin from changing their own role
    if (Number(id) === req.user!.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot change your own role'
      });
    }

    // Check if user exists
    const existingUsers = await executeQuery<User[]>(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update user role
    await executeQuery(
      'UPDATE users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [role, id]
    );

    // Get updated user
    const users = await executeQuery<User[]>(
      'SELECT id, name, email, role, phone, avatar, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'User role updated successfully',
      data: users[0]
    });

  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user role'
    });
  }
});

// Delete user (Admin only)
router.delete('/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (Number(id) === req.user!.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    // Check if user exists
    const existingUsers = await executeQuery<User[]>(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Delete user (this will also delete associated inquiries due to foreign key)
    await executeQuery('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user'
    });
  }
});

// Get user statistics (Admin only)
router.get('/stats/overview', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    // Get total users
    const totalResult = await executeQuery<any[]>(
      'SELECT COUNT(*) as total FROM users'
    );
    const total = totalResult[0].total;

    // Get users by role
    const roleResult = await executeQuery<any[]>(
      'SELECT role, COUNT(*) as count FROM users GROUP BY role'
    );

    // Get recent users (last 30 days)
    const recentResult = await executeQuery<any[]>(
      'SELECT COUNT(*) as count FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
    );
    const recent = recentResult[0].count;

    // Get users with most inquiries
    const topUsersResult = await executeQuery<any[]>(
      `SELECT u.name, u.email, COUNT(i.id) as inquiry_count 
       FROM users u 
       LEFT JOIN inquiries i ON u.id = i.user_id 
       GROUP BY u.id, u.name, u.email 
       ORDER BY inquiry_count DESC 
       LIMIT 10`
    );

    res.json({
      success: true,
      message: 'User statistics retrieved successfully',
      data: {
        total,
        byRole: roleResult,
        recent,
        topUsers: topUsersResult
      }
    });

  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user statistics'
    });
  }
});

export default router;
