import express from 'express';
import { OpenAI } from 'openai';
import KnowledgeBase from '../models/KnowledgeBase.js';
import AuditTrail from '../models/AuditTrail.js';

const router = express.Router();

// Initialize OpenAI client (lazy initialization)
let openai = null;
function getOpenAIClient() {
  if (!openai && process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  return openai;
}

// Generate embeddings for text
async function generateEmbedding(text) {
  const client = getOpenAIClient();
  if (!client) {
    throw new Error('OpenAI API key not configured');
  }
  
  try {
    const response = await client.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating embedding:', error);
    throw error;
  }
}

// Cosine similarity for vector comparison
function cosineSimilarity(vecA, vecB) {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dotProduct / (magA * magB);
}

// RAG Query endpoint
router.post('/query', async (req, res) => {
  try {
    const { question, factoryId, industry = 'steel', language = 'en' } = req.body;
    
    if (!question) {
      return res.status(400).json({ error: 'Question is required' });
    }
    
    console.log(`📝 RAG Query: "${question}"`);
    
    // Generate embedding for the question
    const questionEmbedding = await generateEmbedding(question);
    
    // Retrieve relevant documents from knowledge base
    // For now, using text search + embedding similarity
    const candidates = await KnowledgeBase.find({
      $or: [
        { industry: { $in: [industry, 'all'] } },
        { tags: { $in: [industry, 'general'] } }
      ],
      verified: true
    }).limit(50);
    
    // Calculate similarity scores for each chunk
    let relevantChunks = [];
    for (const doc of candidates) {
      if (!doc.chunks || doc.chunks.length === 0) continue;
      
      for (const chunk of doc.chunks) {
        if (!chunk.embedding || chunk.embedding.length === 0) continue;
        
        const similarity = cosineSimilarity(questionEmbedding, chunk.embedding);
        if (similarity > 0.5) {  // Threshold for relevance
          relevantChunks.push({
            text: chunk.text,
            similarity,
            source: doc.source,
            title: doc.title,
            url: doc.sourceUrl,
            category: doc.category
          });
        }
      }
      
      // Record query
      await doc.recordQuery();
    }
    
    // Sort by similarity and take top 5
    relevantChunks.sort((a, b) => b.similarity - a.similarity);
    const topChunks = relevantChunks.slice(0, 5);
    
    console.log(`✅ Found ${topChunks.length} relevant chunks`);
    
    // Build context from top chunks
    const context = topChunks.map((chunk, i) => 
      `[Source ${i+1}: ${chunk.title} - ${chunk.source}]\n${chunk.text}`
    ).join('\n\n---\n\n');
    
    // Generate answer using GPT with context
    const systemPrompt = `You are an AI sustainability advisor for Indian industrial facilities, specializing in carbon emission management. 
You have deep knowledge of Indian regulations (PCB, BEE, MoEFCC), EU CBAM requirements, and steel industry operations.
Use the provided context to answer questions accurately. Always cite your sources and provide actionable recommendations.
When suggesting solutions, consider Indian-specific factors like DISCOM tariffs, PM-KUSUM subsidies, and CCTS credit trading.
Format monetary values in Indian Rupees (₹).`;
    
    const userPrompt = `Context from regulatory documents and knowledge base:\n\n${context}\n\n---\n\nQuestion: ${question}\n\nProvide a detailed, accurate answer based on the context above. Include specific numbers, regulations, and actionable recommendations where applicable.`;
    
    const client = getOpenAIClient();
    if (!client) {
      return res.status(503).json({ 
        error: 'OpenAI API not configured',
        message: 'Please add OPENAI_API_KEY to backend/.env file'
      });
    }
    
    const completion = await client.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 1000
    });
    
    const answer = completion.choices[0].message.content;
    
    // Log audit trail
    await AuditTrail.log({
      factoryId: factoryId || 'unknown',
      action: 'rag_query',
      details: {
        question,
        answerLength: answer.length,
        sourcesUsed: topChunks.length,
        language
      },
      status: 'success'
    });
    
    res.json({
      success: true,
      answer,
      sources: topChunks.map(c => ({
        title: c.title,
        source: c.source,
        category: c.category,
        relevance: (c.similarity * 100).toFixed(1) + '%',
        url: c.url
      })),
      metadata: {
        tokensUsed: completion.usage.total_tokens,
        model: completion.model
      }
    });
    
  } catch (error) {
    console.error('Error in RAG query:', error);
    res.status(500).json({ 
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Endpoint to add knowledge to database
router.post('/knowledge/add', async (req, res) => {
  try {
    const { title, content, source, category, tags, industry } = req.body;
    
    // Chunk the content (simple splitting by paragraphs)
    const paragraphs = content.split(/\n\n+/).filter(p => p.trim().length > 50);
    
    // Generate embeddings for each chunk
    const chunks = await Promise.all(
      paragraphs.map(async (text, i) => {
        const embedding = await generateEmbedding(text);
        return {
          text,
          position: i,
          embedding,
          metadata: { length: text.length }
        };
      })
    );
    
    const knowledge = new KnowledgeBase({
      title,
      content,
      source,
      category,
      tags,
      industry,
      chunks,
      verified: false
    });
    
    await knowledge.save();
    
    res.json({ 
      success: true, 
      message: 'Knowledge added successfully',
      id: knowledge._id,
      chunksCreated: chunks.length
    });
    
  } catch (error) {
    console.error('Error adding knowledge:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get knowledge base stats
router.get('/knowledge/stats', async (req, res) => {
  try {
    const stats = await KnowledgeBase.aggregate([
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 },
          totalChunks: { $sum: { $size: '$chunks' } },
          avgQueryCount: { $avg: '$queryCount' }
        }
      }
    ]);
    
    const total = await KnowledgeBase.countDocuments();
    const verified = await KnowledgeBase.countDocuments({ verified: true });
    
    res.json({
      success: true,
      total,
      verified,
      bySource: stats
    });
    
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
