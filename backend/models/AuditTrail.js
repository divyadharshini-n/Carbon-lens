import mongoose from 'mongoose';

const auditTrailSchema = new mongoose.Schema({
  factoryId: {
    type: String,
    required: true,
    index: true
  },
  
  action: {
    type: String,
    required: true,
    enum: [
      'emission_logged',
      'data_updated',
      'report_generated',
      'compliance_checked',
      'rag_query',
      'user_login',
      'factory_registered',
      'export_created',
      'threshold_exceeded'
    ]
  },
  
  details: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  
  userId: String,
  userName: String,
  
  // For tracking data changes
  beforeData: mongoose.Schema.Types.Mixed,
  afterData: mongoose.Schema.Types.Mixed,
  
  // Request metadata
  ipAddress: String,
  userAgent: String,
  
  // Status tracking
  status: {
    type: String,
    enum: ['success', 'failure', 'warning'],
    default: 'success'
  },
  
  errorMessage: String,
  
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Compound indexes for efficient audit queries
auditTrailSchema.index({ factoryId: 1, timestamp: -1 });
auditTrailSchema.index({ action: 1, timestamp: -1 });
auditTrailSchema.index({ userId: 1, timestamp: -1 });

// Static method to log audit
auditTrailSchema.statics.log = async function(data) {
  try {
    const audit = new this(data);
    await audit.save();
    return audit;
  } catch (error) {
    console.error('Failed to log audit:', error);
    // Don't throw - audit logging should not break main operations
    return null;
  }
};

const AuditTrail = mongoose.model('AuditTrail', auditTrailSchema);

export default AuditTrail;
