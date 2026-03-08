import mongoose from 'mongoose';

const emissionRecordSchema = new mongoose.Schema({
  factoryId: {
    type: String,
    required: true,
    index: true
  },
  factoryName: String,
  location: String,
  
  // Emission data
  date: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  // Input consumption
  consumption: {
    electricity: { type: Number, default: 0 }, // kWh
    diesel: { type: Number, default: 0 },      // Liters
    coal: { type: Number, default: 0 },        // kg
    naturalGas: { type: Number, default: 0 },  // m³
    transportDistance: { type: Number, default: 0 }, // km
    transportLoad: { type: Number, default: 0 },     // tonnes
  },
  
  // Calculated emissions (kg CO2)
  emissions: {
    electricity: Number,
    diesel: Number,
    coal: Number,
    naturalGas: Number,
    transport: Number,
    total: Number
  },
  
  // Production data
  production: {
    output: Number,      // tonnes of steel
    waste: Number,       // kg of waste
    intensity: Number    // kg CO2 per kg steel
  },
  
  // Compliance status
  compliance: {
    status: { type: String, enum: ['safe', 'warning', 'critical'] },
    pcbLimit: Number,
    utilization: Number  // percentage of limit
  },
  
  // Machine-wise breakdown
  machineEmissions: [{
    machineId: String,
    name: String,
    emission: Number
  }],
  
  // Metadata
  dataSource: { 
    type: String, 
    enum: ['manual', 'ocr', 'natural_language', 'api'],
    default: 'manual'
  },
  verifiedBy: String,
  notes: String
}, {
  timestamps: true
});

// Indexes for efficient queries
emissionRecordSchema.index({ factoryId: 1, date: -1 });
emissionRecordSchema.index({ 'compliance.status': 1 });

// Virtual for daily status
emissionRecordSchema.virtual('isDailyCompliant').get(function() {
  return this.emissions.total < 50000; // PCB daily limit
});

const EmissionRecord = mongoose.model('EmissionRecord', emissionRecordSchema);

export default EmissionRecord;
