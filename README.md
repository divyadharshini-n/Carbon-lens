# CarbonLens - Industrial Carbon Emission Intelligence Platform

🌿 **RAG-Powered Carbon Tracking System for Indian Industries**

Complete solution with AI-powered sustainability advisor, regulatory compliance monitoring, and carbon credit trading support.

## 🎯 Features

### Core Capabilities
- ✅ **Real-time Emission Tracking** - Electricity, diesel, coal, natural gas, transport
- ✅ **Multi-modal Data Entry** - Manual input, OCR bill scanning, Natural Language (EN/HI/TA)
- ✅ **Machine-wise Monitoring** - Track emissions per equipment
- ✅ **RAG-Powered AI Advisor** - Ask questions, get answers with regulatory citations
- ✅ **Compliance Dashboard** - PCB, BEE PAT, ISO 14001, EU CBAM
- ✅ **Carbon Credit Trading** - CCTS integration, revenue estimation
- ✅ **Predictive Analytics** - 30-day emission forecasts
- ✅ **Report Export** - PDF and Excel with audit trails
- ✅ **Multilingual Support** - English, Hindi, Tamil

### RAG Knowledge Base
- Central Pollution Control Board (CPCB) standards
- Tamil Nadu Pollution Control Board (TNPCB) regulations
- Ministry of Environment (MoEFCC) guidelines
- EU Carbon Border Adjustment Mechanism (CBAM)
- BEE Best Available Technologies
- Steel industry best practices

## 🏗️ Architecture

```
Frontend (React + Tailwind CSS)
    ↓
Backend API (Express.js)
    ↓
├── MongoDB (Emissions + Audit Trails)
├── RAG Engine (OpenAI Embeddings + GPT-4)
└── Report Generator (PDF/Excel)
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+ (or MongoDB Atlas account)
- OpenAI API key

### Installation

1. **Clone and Setup**
```powershell
# Run automated setup
npm run setup
```

This will:
- Install all dependencies (frontend + backend)
- Create `.env` files from templates
- Check MongoDB connection

2. **Configure Environment**

Edit `backend/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/carbonlens
OPENAI_API_KEY=sk-your-openai-key-here
PORT=3001
```

3. **Start MongoDB**
```powershell
# If installed locally
net start MongoDB

# Or use MongoDB Atlas cloud database
```

4. **Seed Knowledge Base**
```powershell
cd backend
npm run collect-data
```

This collects regulatory data and creates vector embeddings.

5. **Start Application**

**Option A: Start both servers**
```powershell
npm run full-dev
```

**Option B: Start separately**
```powershell
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm run dev
```

6. **Access Application**
- Frontend: **http://localhost:5173**
- Backend API: **http://localhost:3001**

## 📸 Screenshots

### Landing Page
Multi-industry platform with Indian market focus

### Dashboard
Real-time emission monitoring with compliance badges

### AI Advisor
RAG-powered queries with source citations from CPCB, BEE, MoEFCC

### Data Input
Manual entry + OCR + Natural Language (Hindi/Tamil/English)

### Compliance
Live status against PCB, BEE PAT, ISO 14001, EU CBAM

## 🔧 Development

### Project Structure
```
PSG/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── scripts/         # Data collection scripts
│   ├── server.js        # Express server
│   └── package.json
├── src/
│   └── services/
│       └── api.js       # Frontend API client
├── carbon-tracker.jsx   # Main React component
├── main.jsx            # React entry point
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

### API Integration

Import API service:
```javascript
import api from './services/api';

// Save emission data
const result = await api.emission.save({
  factoryId: 'FAC-001',
  consumption: { electricity: 42000, coal: 12000 },
  production: { output: 180 }
});

// Query RAG system
const answer = await api.rag.query(
  "What are blast furnace emission limits?",
  factoryId,
  "steel",
  "en"
);
```

### Adding New Regulatory Sources

1. Edit `backend/scripts/dataCollector.js`
2. Create new collector function
3. Add documents with content, source, category
4. Run `npm run collect-data`

## 📊 Data Collection

The system automatically collects and processes:

| Source | Documents | Coverage |
|--------|-----------|----------|
| CPCB | 2 | National emission standards |
| TNPCB | 1 | Tamil Nadu state regulations |
| MoEFCC | 1 | Carbon Credit Trading Scheme |
| EU CBAM | 1 | Export compliance requirements |
| BEE | 1 | Best available technologies |

Total: **5 documents, ~45 vector chunks**

## 🤖 RAG System

### How It Works
1. User asks question in natural language
2. Generate question embedding (OpenAI)
3. Find similar document chunks (cosine similarity)
4. Build context from top 5 chunks
5. Generate answer using GPT-4 with citations

### Example Queries
- "What are the CPCB daily emission limits for steel plants?"
- "How much carbon credit can I earn with biomass co-firing?"
- "What is the EU CBAM penalty for high emission steel exports?"
- "बिजली के उत्सर्जन कारक क्या हैं?" (Hindi)

## 📄 Report Generation

### Export Options
- **PDF Report**: Emission summary, compliance status, detailed records
- **Excel Report**: Sheets for summary + detailed data

### Audit Trail
Every action logged:
- Emission data entries
- RAG queries
- Report exports
- Compliance checks
- Data modifications

## 🌍 Regulatory Compliance

### Supported Frameworks
- **PCB (CPCB/SPCB)**: Daily/monthly emission monitoring
- **BEE PAT Scheme**: Perform Achieve Trade compliance
- **ISO 14001**: Environmental management system
- **EU CBAM**: Carbon Border Adjustment for exports
- **CCTS**: India Carbon Credit Trading Scheme

## 🔮 Roadmap

- [ ] Satellite data integration (NASA OCO-2, MODIS, AIRS)
- [ ] Pinecone/Weaviate vector DB for faster retrieval
- [ ] WhatsApp/Telegram bot for emission logging
- [ ] Multi-factory dashboard for corporate groups
- [ ] Mobile app (React Native)
- [ ] Blockchain-based emission certificates
- [ ] Integration with CPCB OCEMS portal

## 🛠️ Tech Stack

**Frontend:**
- React 18
- Tailwind CSS 3
- Vite

**Backend:**
- Express.js
- MongoDB + Mongoose
- OpenAI API (Embeddings + GPT-4)
- PDFKit, ExcelJS

**AI/ML:**
- RAG (Retrieval-Augmented Generation)
- Vector embeddings (text-embedding-3-small)
- Cosine similarity search
- GPT-4 Turbo for responses

## 📝 Environment Variables

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:3001
```

### Backend (`backend/.env`)
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/carbonlens
OPENAI_API_KEY=sk-...
CORS_ORIGIN=http://localhost:5173
```

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB is running: `mongo --eval "db.adminCommand('ping')"`
- Verify OpenAI API key in `.env`
- Check port 3001 is available

### RAG not returning results
- Run data collection: `cd backend && npm run collect-data`
- Check knowledge base: `mongo carbonlens --eval "db.knowledgebases.count()"`
- Verify OpenAI API key is valid

### Frontend can't connect to backend
- Ensure backend is running on port 3001
- Check `.env` has correct `VITE_API_URL`
- Verify CORS settings in `backend/server.js`

## 📞 Support

For questions or issues:
- Check `backend/README.md` for detailed API docs
- Review MongoDB collections for data issues
- Test API endpoints using `curl` or Postman
- Check browser console for frontend errors

## 📄 License

Built for emerging economy industries - India first, global ready.

---

**CarbonLens** - Carbon Intelligence for Every Industry 🌿
