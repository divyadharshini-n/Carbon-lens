import mongoose from 'mongoose';

const knowledgeBaseSchema = new mongoose.Schema({
  // Document identification
  title: {
    type: String,
    required: true
  },
  source: {
    type: String,
    required: true,
    enum: [
      'CPCB',
      'TNPCB',
      'MoEFCC',
      'BEE',
      'CEA',
      'EU_CBAM',
      'NASA_OCO2',
      'NASA_MODIS',
      'NASA_AIRS',
      'ISO',
      'Industry_Report',
      'Manual_Entry'
    ]
  },
  sourceUrl: String,
  
  // Content
  content: {
    type: String,
    required: true
  },
  
  // Chunked text for RAG
  chunks: [{
    text: String,
    position: Number,
    embedding: [Number],  // Vector embedding
    metadata: mongoose.Schema.Types.Mixed
  }],
  
  // Categorization
  category: {
    type: String,
    enum: [
      'regulation',
      'compliance',
      'technology',
      'best_practice',
      'emission_factor',
      'carbon_credit',
      'equipment',
      'monitoring'
    ]
  },
  
  tags: [String],
  
  // Indian context
  applicableStates: [String],  // For state-specific regulations
  industry: {
    type: String,
    enum: ['steel', 'textile', 'food', 'chemical', 'agriculture', 'manufacturing', 'all']
  },
  
  // Document metadata
  publishedDate: Date,
  validFrom: Date,
  validUntil: Date,
  version: String,
  language: {
    type: String,
    default: 'en',
    enum: ['en', 'hi', 'ta']
  },
  
  // Quality indicators
  verified: {
    type: Boolean,
    default: false
  },
  verifiedBy: String,
  verifiedDate: Date,
  
  // Usage statistics
  queryCount: {
    type: Number,
    default: 0
  },
  lastQueried: Date,
  relevanceScore: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
knowledgeBaseSchema.index({ source: 1, category: 1 });
knowledgeBaseSchema.index({ tags: 1 });
knowledgeBaseSchema.index({ industry: 1 });
knowledgeBaseSchema.index({ 'chunks.embedding': 1 });
knowledgeBaseSchema.index({ title: 'text', content: 'text' });

// Method to increment query count
knowledgeBaseSchema.methods.recordQuery = async function() {
  this.queryCount += 1;
  this.lastQueried = new Date();
  await this.save();
};

const KnowledgeBase = mongoose.model('KnowledgeBase', knowledgeBaseSchema);

export default KnowledgeBase;
