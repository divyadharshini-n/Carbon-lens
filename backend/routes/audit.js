import express from 'express';
import AuditTrail from '../models/AuditTrail.js';

const router = express.Router();

// Get audit trail for a factory
router.get('/:factoryId', async (req, res) => {
  try {
    const { factoryId } = req.params;
    const { 
      startDate, 
      endDate, 
      action, 
      status,
      limit = 100,
      page = 1 
    } = req.query;
    
    let query = { factoryId };
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    if (action) query.action = action;
    if (status) query.status = status;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [trails, total] = await Promise.all([
      AuditTrail.find(query)
        .sort({ timestamp: -1 })
        .limit(parseInt(limit))
        .skip(skip),
      AuditTrail.countDocuments(query)
    ]);
    
    res.json({
      success: true,
      trails,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
    
  } catch (error) {
    console.error('Error fetching audit trail:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get audit statistics
router.get('/:factoryId/stats', async (req, res) => {
  try {
    const { factoryId } = req.params;
    const { days = 30 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const stats = await AuditTrail.aggregate([
      {
        $match: {
          factoryId,
          timestamp: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 },
          successCount: {
            $sum: { $cond: [{ $eq: ['$status', 'success'] }, 1, 0] }
          },
          failureCount: {
            $sum: { $cond: [{ $eq: ['$status', 'failure'] }, 1, 0] }
          }
        }
      }
    ]);
    
    const totalActions = await AuditTrail.countDocuments({
      factoryId,
      timestamp: { $gte: startDate }
    });
    
    res.json({
      success: true,
      period: `Last ${days} days`,
      totalActions,
      byAction: stats
    });
    
  } catch (error) {
    console.error('Error fetching audit stats:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
