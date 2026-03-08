# CarbonLens Backend - RAG-Powered Emission Intelligence System

Complete backend infrastructure with RAG (Retrieval-Augmented Generation) for Indian industrial carbon emission tracking.

## 🏗️ Architecture

```
Backend Stack:
├── Express.js API Server
├── MongoDB Database (Audit Trails + Emissions)
├── OpenAI Embeddings (text-embedding-3-small)
├── GPT-4 Turbo (RAG responses)
└── Vector Search (Cosine Similarity)

Data Sources:
├── Central Pollution Control Board (CPCB)
├── Tamil Nadu Pollution Control Board (TNPCB)
├── Ministry of Environment (MoEFCC)
├── EU CBAM Regulations
└── BEE Best Practices
```

## 📋 Prerequisites

1. **Node.js** (v18 or higher)
2. **MongoDB** (v6 or higher) - Running locally or MongoDB Atlas
3. **OpenAI API Key** - For embeddings and RAG

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Copy the example environment file:
```bash
copy .env.example .env
```

Edit `.env` and add your credentials:
```env
MONGODB_URI=mongodb://localhost:27017/carbonlens
OPENAI_API_KEY=sk-your-openai-api-key-here
PORT=3001
```

### 3. Start MongoDB

**Windows:**
```powershell
# If MongoDB is installed as a service
net start MongoDB

# Or run manually
mongod --dbpath C:\data\db
```

**Alternative: Use MongoDB Atlas**
- Create free cluster at mongodb.com/atlas
- Update MONGODB_URI in `.env` with connection string

### 4. Seed Knowledge Base

Collect regulatory data and generate embeddings:
```bash
npm run collect-data
```

This will:
- Fetch data from CPCB, TNPCB, MoEFCC, EU CBAM, BEE
- Chunk documents into manageable pieces
- Generate vector embeddings using OpenAI
- Store in MongoDB for RAG retrieval

Expected output:
```
📥 Collecting data from Central Pollution Control Board...
  ✅ Saved: "CPCB Emission Standards for Steel Industry" (12 chunks)
📥 Collecting data from Tamil Nadu Pollution Control Board...
  ✅ Saved: "TNPCB Emission Standards..." (8 chunks)
...
📊 Collection Summary:
  Total Documents: 5
  Total Chunks: 45
```

### 5. Start Server

```bash
npm run dev
```

Server will start at: **http://localhost:3001**

## 🎯 API Endpoints

### Health Check
```http
GET /health
```

### Emissions

**Save Emission Data:**
```http
POST /api/emissions/save
Content-Type: application/json

{
  "factoryId": "FAC-001",
  "consumption": {
    "electricity": 42000,
    "diesel": 850,
    "coal": 12000,
    "naturalGas": 450
  },
  "production": {
    "output": 180,
    "waste": 450
  }
}
```

**Get History:**
```http
GET /api/emissions/history/:factoryId?days=30
```

### RAG (AI Advisor)

**Ask Question:**
```http
POST /api/rag/query
Content-Type: application/json

{
  "question": "What are the CPCB emission limits for blast furnaces?",
  "factoryId": "FAC-001",
  "industry": "steel",
  "language": "en"
}
```

Response:
```json
{
  "success": true,
  "answer": "According to CPCB standards, blast furnaces...",
  "sources": [
    {
      "title": "CPCB Emission Standards for Steel Industry",
      "source": "CPCB",
      "relevance": "94.2%"
    }
  ]
}
```

### Compliance

**Check Compliance:**
```http
GET /api/compliance/check/:factoryId
```

Returns compliance status against PCB, BEE, ISO 14001, EU CBAM.

### Reports

**Export PDF Report:**
```http
GET /api/reports/pdf/:factoryId?startDate=2026-01-01&endDate=2026-03-05
```

**Export Excel Report:**
```http
GET /api/reports/excel/:factoryId?startDate=2026-01-01&endDate=2026-03-05
```

### Audit Trail

**Get Audit Logs:**
```http
GET /api/audit/:factoryId?days=30&action=emission_logged
```

## 🗄️ Database Schema

### Collections

**emissionrecords** - Daily emission data
- Consumption metrics (electricity, fuel)
- Calculated emissions (kg CO₂)
- Compliance status
- Machine-wise breakdown

**knowledgebases** - RAG document store
- Document content
- Vector embeddings
- Source metadata
- Query statistics

**audittrails** - Complete audit log
- All system actions
- User activities
- Data changes
- Timestamp tracking

**factories** - Factory profiles
- Registration details
- Emission limits
- Contact information

## 🤖 RAG System Details

### How It Works

1. **Question Processing**
   - User asks question in natural language
   - Generate embedding for question using OpenAI

2. **Document Retrieval**
   - Calculate cosine similarity with all document chunks
   - Retrieve top 5 most relevant chunks (threshold: 0.5)

3. **Context Building**
   - Combine relevant chunks with source citations
   - Build context window for GPT-4

4. **Answer Generation**
   - Send context + question to GPT-4 Turbo
   - Generate accurate, source-cited answer
   - Return with relevance scores

### Embedding Model
- **Model:** text-embedding-3-small
- **Dimensions:** 1536
- **Cost:** $0.02 per 1M tokens
- **Speed:** ~100ms per embedding

### LLM Model
- **Model:** gpt-4-turbo-preview
- **Temperature:** 0.3 (factual responses)
- **Max tokens:** 1000
- **Cost:** $0.01 per 1K input tokens

## 📊 Knowledge Base Sources

| Source | Documents | Category | Coverage |
|--------|-----------|----------|----------|
| CPCB | 2 | Regulations | National emission standards |
| TNPCB | 1 | Regulations | State-specific (Tamil Nadu) |
| MoEFCC | 1 | Carbon Credits | CCTS framework |
| EU CBAM | 1 | Compliance | Export requirements |
| BEE | 1 | Best Practices | Technology recommendations |

## 🔧 Customization

### Adding New Data Sources

Create a collector function in `scripts/dataCollector.js`:

```javascript
async function collectYourSource() {
  const documents = [{
    title: "Your Document Title",
    content: "Full document text...",
    source: "SOURCE_NAME",
    category: "regulation", // or best_practice, technology, etc.
    tags: ["tag1", "tag2"],
    industry: "steel"
  }];
  
  // Processing logic...
}
```

### Adjusting RAG Parameters

In `routes/rag.js`:
- **Similarity threshold:** Line 56 (`> 0.5`)
- **Top chunks:** Line 72 (`.slice(0, 5)`)
- **Temperature:** Line 99 (`temperature: 0.3`)

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongo --eval "db.adminCommand('ping')"

# Check connection string
echo $MONGODB_URI
```

### OpenAI API Errors
```bash
# Test API key
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer $OPENAI_API_KEY"
```

### No RAG Results
- Ensure data collection completed successfully
- Check knowledge base: `db.knowledgebases.count()`
- Verify embeddings are present in chunks

## 🔒 Production Deployment

### Environment Variables
- Use strong MongoDB credentials
- Rotate API keys regularly
- Enable MongoDB authentication
- Set `NODE_ENV=production`

### Performance Optimization
- Add MongoDB indexes (already configured)
- Implement caching for frequent queries
- Use connection pooling
- Enable gzip compression

### Monitoring
- Set up application logs (Winston/Pino)
- Monitor API response times
- Track RAG query performance
- Set up MongoDB alerts for disk space

## 📈 Future Enhancements

- [ ] Implement vector database (Pinecone/Weaviate) for faster retrieval
- [ ] Add multilingual support in RAG (Hindi, Tamil)
- [ ] Integrate real-time satellite data from NASA APIs
- [ ] Support for batch emission imports (CSV/Excel)
- [ ] Webhook notifications for compliance breaches
- [ ] GraphQL API option
- [ ] WebSocket support for real-time updates

## 📞 Support

For issues or questions:
- Check API logs in console
- Review MongoDB collections
- Test endpoints using included Postman collection
- Check OpenAI API usage dashboard

## 📄 License

Built for CarbonLens - Industrial Emission Intelligence Platform
