import express from 'express';
import EmissionRecord from '../models/EmissionRecord.js';
import Factory from '../models/Factory.js';
import AuditTrail from '../models/AuditTrail.js';

const router = express.Router();

// Save emission data
router.post('/save', async (req, res) => {
  try {
    const { factoryId, consumption, production } = req.body;
    
    // Calculate emissions using India-specific factors
    const EMISSION_FACTORS = {
      electricity: 0.82,
      diesel: 2.68,
      coal: 2.42,
      naturalGas: 2.02,
      transport: 0.089
    };
    
    const emissions = {
      electricity: (consumption.electricity || 0) * EMISSION_FACTORS.electricity,
      diesel: (consumption.diesel || 0) * EMISSION_FACTORS.diesel,
      coal: (consumption.coal || 0) * EMISSION_FACTORS.coal,
      naturalGas: (consumption.naturalGas || 0) * EMISSION_FACTORS.naturalGas,
      transport: (consumption.transportDistance || 0) * (consumption.transportLoad || 0) * EMISSION_FACTORS.transport
    };
    
    emissions.total = Object.values(emissions).reduce((a, b) => a + b, 0);
    
    // Determine compliance status
    const status = emissions.total < 35000 ? 'safe' : emissions.total < 80000 ? 'warning' : 'critical';
    
    // Create emission record
    const record = new EmissionRecord({
      factoryId,
      consumption,
      emissions,
      production: {
        output: production?.output || 0,
        waste: production?.waste || 0,
        intensity: production?.output ? emissions.total / (production.output * 1000) : 0
      },
      compliance: {
        status,
        pcbLimit: 50000,
        utilization: (emissions.total / 50000) * 100
      },
      dataSource: req.body.dataSource || 'manual'
    });
    
    await record.save();
    
    // Update factory stats
    await Factory.findOneAndUpdate(
      { factoryId },
      { 
        $inc: { 'stats.totalEmissions': emissions.total, 'stats.totalRecords': 1 },
        $set: { 'stats.lastUpdated': new Date() }
      }
    );
    
    // Log audit trail
    await AuditTrail.log({
      factoryId,
      action: 'emission_logged',
      details: {
        emissionTotal: emissions.total,
        status,
        dataSource: record.dataSource
      },
      status: 'success'
    });
    
    res.json({ 
      success: true, 
      record,
      message: 'Emission data saved successfully'
    });
    
  } catch (error) {
    console.error('Error saving emission:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get emission history
router.get('/history/:factoryId', async (req, res) => {
  try {
    const { factoryId } = req.params;
    const { days = 30, startDate, endDate } = req.query;
    
    let query = { factoryId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    } else {
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - parseInt(days));
      query.date = { $gte: daysAgo };
    }
    
    const records = await EmissionRecord.find(query)
      .sort({ date: -1 })
      .limit(100);
    
    res.json({ success: true, records, count: records.length });
    
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get daily summary
router.get('/summary/:factoryId', async (req, res) => {
  try {
    const { factoryId } = req.params;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayRecord = await EmissionRecord.findOne({
      factoryId,
      date: { $gte: today }
    }).sort({ date: -1 });
    
    // Get 30-day stats
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const monthlyRecords = await EmissionRecord.find({
      factoryId,
      date: { $gte: thirtyDaysAgo }
    });
    
    const monthlyTotal = monthlyRecords.reduce((sum, r) => sum + r.emissions.total, 0);
    const avgDaily = monthlyRecords.length > 0 ? monthlyTotal / monthlyRecords.length : 0;
    
    res.json({
      success: true,
      today: todayRecord,
      monthly: {
        total: monthlyTotal,
        average: avgDaily,
        recordCount: monthlyRecords.length
      }
    });
    
  } catch (error) {
    console.error('Error fetching summary:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
