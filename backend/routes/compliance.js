import express from 'express';
import EmissionRecord from '../models/EmissionRecord.js';
import AuditTrail from '../models/AuditTrail.js';

const router = express.Router();

// Regulatory limits (India-specific)
const LIMITS = {
  PCB_DAILY: 50000,
  PCB_CRITICAL: 80000,
  BEE_MONTHLY: 1200000,
  CBAM_INTENSITY: 20  // kg CO2 per kg steel
};

// Check compliance for a factory
router.get('/check/:factoryId', async (req, res) => {
  try {
    const { factoryId } = req.params;
    
    // Get today's emission
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayRecord = await EmissionRecord.findOne({
      factoryId,
      date: { $gte: today }
    }).sort({ date: -1 });
    
    // Get monthly emissions
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    
    const monthlyRecords = await EmissionRecord.find({
      factoryId,
      date: { $gte: monthStart }
    });
    
    const monthlyTotal = monthlyRecords.reduce((sum, r) => sum + r.emissions.total, 0);
    
    // Check each framework
    const compliance = {
      PCB: {
        framework: 'Central Pollution Control Board',
        daily: {
          current: todayRecord?.emissions.total || 0,
          limit: LIMITS.PCB_DAILY,
          status: !todayRecord ? 'no_data' : 
                  todayRecord.emissions.total < LIMITS.PCB_DAILY * 0.7 ? 'safe' :
                  todayRecord.emissions.total < LIMITS.PCB_CRITICAL ? 'warning' : 'critical',
          utilization: todayRecord ? (todayRecord.emissions.total / LIMITS.PCB_DAILY * 100).toFixed(1) : 0
        },
        actions: []
      },
      BEE: {
        framework: 'BEE PAT Scheme',
        monthly: {
          current: monthlyTotal,
          limit: LIMITS.BEE_MONTHLY,
          status: monthlyTotal < LIMITS.BEE_MONTHLY * 0.7 ? 'safe' :
                  monthlyTotal < LIMITS.BEE_MONTHLY ? 'warning' : 'critical',
          utilization: (monthlyTotal / LIMITS.BEE_MONTHLY * 100).toFixed(1)
        },
        actions: []
      },
      ISO14001: {
        framework: 'ISO 14001:2015 EMS',
        status: todayRecord?.emissions.total < LIMITS.PCB_DAILY * 1.5 ? 'compliant' : 'action_required',
        nextAudit: 'Q4 2026',
        actions: []
      },
      CBAM: {
        framework: 'EU Carbon Border Adjustment Mechanism',
        intensity: todayRecord?.production?.intensity || 0,
        limit: LIMITS.CBAM_INTENSITY,
        status: !todayRecord ? 'no_data' :
                todayRecord.production.intensity < LIMITS.CBAM_INTENSITY * 0.8 ? 'safe' :
                todayRecord.production.intensity < LIMITS.CBAM_INTENSITY ? 'warning' : 'penalty_risk',
        penaltyRisk: todayRecord ? 
          Math.max(0, (todayRecord.production.intensity - LIMITS.CBAM_INTENSITY) * 45) : 0,
        actions: []
      }
    };
    
    // Add specific action items
    if (compliance.PCB.daily.status === 'critical') {
      compliance.PCB.actions.push('Submit Form-1 to State PCB immediately');
      compliance.PCB.actions.push('Reduce non-critical production operations');
    } else if (compliance.PCB.daily.status === 'warning') {
      compliance.PCB.actions.push('Consider shifting production to night hours');
    }
    
    if (compliance.BEE.monthly.status !== 'safe') {
      compliance.BEE.actions.push('File energy audit report by March 31');
      compliance.BEE.actions.push('Review PAT target compliance');
    }
    
    if (compliance.CBAM.status === 'penalty_risk') {
      compliance.CBAM.actions.push('Generate embedded carbon certificates for EU exports');
      compliance.CBAM.actions.push(`Potential penalty: €${compliance.CBAM.penaltyRisk.toFixed(2)}/tonne`);
    }
    
    // Log compliance check
    await AuditTrail.log({
      factoryId,
      action: 'compliance_checked',
      details: {
        pcbStatus: compliance.PCB.daily.status,
        beeStatus: compliance.BEE.monthly.status,
        cbamStatus: compliance.CBAM.status
      },
      status: 'success'
    });
    
    res.json({
      success: true,
      factoryId,
      checkDate: new Date(),
      compliance
    });
    
  } catch (error) {
    console.error('Error checking compliance:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get compliance history
router.get('/history/:factoryId', async (req, res) => {
  try {
    const { factoryId } = req.params;
    const { days = 30 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const records = await EmissionRecord.find({
      factoryId,
      date: { $gte: startDate }
    }).sort({ date: 1 });
    
    const complianceHistory = records.map(record => ({
      date: record.date,
      emission: record.emissions.total,
      status: record.compliance.status,
      pcbCompliant: record.emissions.total < LIMITS.PCB_DAILY,
      intensity: record.production?.intensity || 0,
      cbamCompliant: (record.production?.intensity || 0) < LIMITS.CBAM_INTENSITY
    }));
    
    const summary = {
      totalDays: records.length,
      compliantDays: records.filter(r => r.compliance.status === 'safe').length,
      warningDays: records.filter(r => r.compliance.status === 'warning').length,
      criticalDays: records.filter(r => r.compliance.status === 'critical').length,
      complianceRate: records.length > 0 ? 
        (records.filter(r => r.compliance.status === 'safe').length / records.length * 100).toFixed(1) : 0
    };
    
    res.json({
      success: true,
      summary,
      history: complianceHistory
    });
    
  } catch (error) {
    console.error('Error fetching compliance history:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
