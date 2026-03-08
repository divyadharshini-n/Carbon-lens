import mongoose from 'mongoose';

const factorySchema = new mongoose.Schema({
  factoryId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  // Basic info
  factoryName: {
    type: String,
    required: true
  },
  location: {
    city: String,
    state: String,
    country: { type: String, default: 'India' },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  
  // Factory details
  size: Number,  // sq meters
  machines: Number,
  industry: {
    type: String,
    enum: ['steel', 'textile', 'food', 'chemical', 'agriculture', 'manufacturing'],
    default: 'steel'
  },
  
  // Power & Fuel
  powerSource: {
    type: String,
    enum: ['grid', 'solar', 'captive', 'mixed'],
    default: 'grid'
  },
  fuelTypes: [String],
  
  // Regulatory
  registrationNumber: String,
  pcbId: String,
  beeId: String,
  
  // Limits & Baselines
  emissionLimits: {
    daily: { type: Number, default: 50000 },
    monthly: { type: Number, default: 1200000 }
  },
  
  baseline: {
    monthlyEmission: Number,
    emissionIntensity: Number,  // kg CO2 per unit output
    calculatedDate: Date
  },
  
  // Contact
  contactPerson: String,
  email: String,
  phone: String,
  
  // Status
  active: {
    type: Boolean,
    default: true
  },
  
  // Statistics
  stats: {
    totalEmissions: { type: Number, default: 0 },
    totalRecords: { type: Number, default: 0 },
    averageDaily: { type: Number, default: 0 },
    lastUpdated: Date
  }
}, {
  timestamps: true
});

// Virtual for generating factory ID
factorySchema.pre('save', async function(next) {
  if (!this.factoryId) {
    const count = await mongoose.model('Factory').countDocuments();
    this.factoryId = `FAC-${Date.now()}-${count + 1}`;
  }
  next();
});

const Factory = mongoose.model('Factory', factorySchema);

export default Factory;
