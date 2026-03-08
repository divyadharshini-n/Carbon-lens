# CarbonLens Technical Stack Documentation

**Document Version:** 1.0  
**Last Updated:** March 6, 2026  
**Project:** CarbonLens - Industrial Carbon Emission Intelligence Platform  
**Prepared By:** Technical Documentation Team  

---

## Executive Summary

CarbonLens is a full-stack web application designed for real-time carbon emission tracking, regulatory compliance monitoring, and AI-powered sustainability advisory for Indian industrial facilities. Built on modern JavaScript/Node.js ecosystem, the platform integrates RAG (Retrieval-Augmented Generation) technology for intelligent query resolution backed by regulatory knowledge bases.

**Deployment Model:** Self-hosted or Cloud (MongoDB Atlas compatible)  
**Target Users:** Industrial Environmental Compliance Officers, Steel Manufacturing Plants  
**Compliance Standards:** CPCB, TNPCB, MoEFCC, ISO 14001, EU CBAM, BEE PAT  

---

## 1. Technology Stack Overview

### 1.1 Frontend Stack

| **Category** | **Technology** | **Version** | **Purpose** |
|--------------|----------------|-------------|-------------|
| **UI Framework** | React | 18.2.0 | Component-based UI library for building interactive dashboards |
| **Build Tool** | Vite | 5.1.0 | Next-generation frontend build tool with HMR (Hot Module Replacement) |
| **Styling Framework** | Tailwind CSS | 3.4.19 | Utility-first CSS framework for rapid UI development |
| **CSS Processing** | PostCSS | 8.5.8 | CSS transformations and autoprefixing |
| **CSS Vendor Prefixing** | Autoprefixer | 10.4.27 | Automatic vendor prefix addition for cross-browser compatibility |
| **Build Plugin** | @vitejs/plugin-react | 4.2.1 | Official Vite plugin for React Fast Refresh support |
| **Process Manager** | Concurrently | 8.2.2 | Run multiple npm scripts simultaneously (frontend + backend) |

**Architecture Pattern:** Single Page Application (SPA)  
**Module System:** ES Modules (type: "module" in package.json)  
**State Management:** React Hooks (useState, useEffect, useRef)  

---

### 1.2 Backend Stack

| **Category** | **Technology** | **Version** | **Purpose** |
|--------------|----------------|-------------|-------------|
| **Runtime** | Node.js | 22.19.0 | JavaScript runtime for server-side execution |
| **Web Framework** | Express.js | 4.18.2 | Minimalist web application framework for RESTful API |
| **Database** | MongoDB | 8.x (via Mongoose) | NoSQL document database for flexible data modeling |
| **ODM** | Mongoose | 8.0.3 | MongoDB object modeling library with schema validation |
| **AI/ML Integration** | OpenAI API | 4.20.1 | GPT-4 for RAG query responses, text-embedding-3-small for vector embeddings |
| **CORS** | cors | 2.8.5 | Cross-Origin Resource Sharing middleware |
| **Environment Config** | dotenv | 16.3.1 | Environment variable management from .env files |
| **HTTP Client** | Axios | 1.6.2 | Promise-based HTTP client for external API calls |
| **HTML Parser** | Cheerio | 1.0.0-rc.12 | Server-side jQuery implementation for web scraping |
| **PDF Parser** | pdf-parse | 1.1.1 | Text extraction from PDF documents (for OCR bill scanning) |
| **PDF Generator** | PDFKit | 0.13.0 | Industry-grade PDF document generation for reports |
| **Excel Generator** | ExcelJS | 4.4.0 | Multi-sheet Excel workbook creation with formatting |
| **Date Utilities** | date-fns | 3.0.6 | Modern JavaScript date utility library |

**Architecture Pattern:** RESTful API with MVC-like structure  
**API Design:** Resource-based endpoints with CRUD operations  
**Process Management:** Node.js native `--watch` flag (development) or PM2/systemd (production)  

---

### 1.3 Database Architecture

**Primary Database:** MongoDB 8.0+  
**Connection:** Mongoose ODM with connection pooling  

#### Database Collections (Schemas)

| **Collection** | **Purpose** | **Key Fields** |
|----------------|-------------|----------------|
| **EmissionRecord** | Daily emission logs per factory | factoryId, date, emissions{coal, electricity, diesel, gas}, production, compliance{status, alerts}, machines[] |
| **Factory** | Factory master data | factoryId, factoryName, location{city, state, coordinates}, industryType, capacity, contact |
| **AuditTrail** | System activity logs for compliance | factoryId, action, details, userId, timestamp, status, ipAddress |
| **KnowledgeBase** | RAG document store with embeddings | title, source, content, chunks[]{text, embedding, metadata}, category, tags, applicableStates[] |

**Indexing Strategy:**
- `factoryId` + `date` compound index on EmissionRecord (query optimization)
- `factoryId` indexed on all collections
- Vector index on `chunks.embedding` for similarity search

**Data Retention:** 7 years minimum (regulatory compliance requirement)

---

### 1.4 AI/ML Technology Stack

| **Component** | **Technology** | **Model** | **Purpose** |
|---------------|----------------|-----------|-------------|
| **Embeddings** | OpenAI Embeddings API | text-embedding-3-small (1536 dimensions) | Convert regulatory documents to vector embeddings |
| **RAG Engine** | Custom implementation | GPT-4 (via OpenAI Chat Completion) | Answer user queries using retrieved context from knowledge base |
| **Vector Search** | MongoDB aggregation + cosine similarity | Native JavaScript implementation | Find most relevant document chunks for user queries |
| **Context Window** | Top-K retrieval | K=5 most similar chunks | Balance between relevance and token usage |
| **Temperature** | 0.2 | Low temperature for factual accuracy | Minimize hallucination in compliance-critical responses |

**RAG Workflow:**
1. User query → Generate embedding vector
2. Cosine similarity search against knowledge base
3. Retrieve top 5 relevant document chunks
4. Construct prompt with retrieved context
5. GPT-4 generates response with source citations
6. Return answer + source documents to frontend

---

### 1.5 Browser APIs & Web Standards

| **API** | **Purpose** | **Browser Support** |
|---------|-------------|---------------------|
| **Web Speech API** | Multilingual voice input (English, Hindi, Tamil) | Chrome 33+, Edge 79+, Safari 14.1+ |
| **File API** | OCR bill upload functionality | All modern browsers |
| **Fetch API** | HTTP requests to backend API | All modern browsers |
| **LocalStorage** | Session persistence (optional enhancement) | All modern browsers |
| **Canvas API** | PDF preview rendering (future enhancement) | All modern browsers |

**Voice Recognition Configuration:**
- Languages: `en-IN` (English-India), `hi-IN` (Hindi-India), `ta-IN` (Tamil-India)
- Continuous recognition: Enabled
- Interim results: Enabled for real-time feedback

---

### 1.6 External API Integrations

| **Service** | **Purpose** | **Authentication** | **Data Source** |
|-------------|-------------|-------------------|-----------------|
| **OpenAI API** | RAG embeddings + GPT-4 responses | Bearer token (API key) | N/A |
| **NASA OCO-2** | Satellite carbon dioxide data (optional) | API key | https://oco2.gesdisc.eosdis.nasa.gov |
| **NASA MODIS** | Aerosol optical depth (optional) | API key | https://modis.gsfc.nasa.gov |
| **NASA AIRS** | Atmospheric CO2 concentration (optional) | API key | https://airs.jpl.nasa.gov |
| **CPCB** | Web scraping for regulatory updates | Public web scraping | https://cpcb.nic.in |
| **MoEFCC** | Environmental guidelines scraping | Public web scraping | https://moef.gov.in |
| **TNPCB** | Tamil Nadu state regulations | Public web scraping | https://tnpcb.gov.in |

**Rate Limiting:** Implemented client-side (500ms delay between scraping requests)  
**Error Handling:** Graceful fallback with retry logic (3 attempts)

---

## 2. Development Tools & DevOps

### 2.1 Development Environment

| **Tool** | **Version** | **Purpose** |
|----------|-------------|-------------|
| **Node.js** | 22.19.0 | JavaScript runtime |
| **npm** | 10.x | Package manager |
| **Git** | 2.x+ | Version control |
| **VS Code** | Latest | Recommended IDE |
| **MongoDB Compass** | Latest | Database GUI (optional) |
| **Postman** | Latest | API testing (optional) |

**Recommended VS Code Extensions:**
- ESLint
- Prettier
- MongoDB for VS Code
- Tailwind CSS IntelliSense
- React Developer Tools

---

### 2.2 Build & Deployment

**Frontend Build Process:**
```bash
npm run build          # Vite production build
npm run preview        # Preview production build locally
```

**Backend Deployment:**
```bash
npm start              # Production server (node server.js)
npm run dev            # Development with auto-reload (--watch flag)
```

**Concurrent Development:**
```bash
npm run full-dev       # Runs frontend + backend simultaneously
```

**Environment Variables:** Managed via `.env` file (see section 3.3)

---

### 2.3 Scripts & Automation

| **Script** | **Command** | **Purpose** |
|------------|-------------|-------------|
| **Frontend Dev** | `npm run dev` | Start Vite dev server (port 5173) |
| **Backend Dev** | `cd backend && npm run dev` | Start Express server with hot reload |
| **Full Stack Dev** | `npm run full-dev` | Run both frontend and backend |
| **Production Build** | `npm run build` | Create optimized production bundle |
| **Data Collection** | `cd backend && npm run collect-data` | Scrape regulatory data from CPCB/MoEFCC/TNPCB |
| **Seed Embeddings** | `cd backend && npm run seed-embeddings` | Generate vector embeddings for knowledge base |

---

## 3. System Architecture

### 3.1 Application Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   Browser   │  │ Web Speech   │  │   File Upload API    │  │
│  │  (React UI) │  │     API      │  │                      │  │
│  └──────┬──────┘  └──────┬───────┘  └──────────┬───────────┘  │
└─────────┼─────────────────┼───────────────────────┼─────────────┘
          │                 │                       │
          │            HTTP REST API                │
          │          (JSON over HTTPS)              │
          ▼                 ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               Express.js REST API Server                  │  │
│  │                     (Port 3001)                          │  │
│  ├───────────┬─────────────┬───────────────┬─────────────────┤  │
│  │ Emissions │   RAG       │   Reports     │   Compliance    │  │
│  │  Routes   │  Routes     │   Routes      │    Routes       │  │
│  └───────────┴─────────────┴───────────────┴─────────────────┘  │
└────────┬──────────────────┬────────────────────┬────────────────┘
         │                  │                    │
         ▼                  ▼                    ▼
┌─────────────────────────────────────────────────────────────────┐
│                       DATA LAYER                                │
│  ┌──────────────────────┐  ┌────────────────┐  ┌────────────┐  │
│  │   MongoDB Database   │  │  OpenAI API    │  │  External  │  │
│  │  ┌────────────────┐  │  │  (GPT-4 +      │  │  APIs      │  │
│  │  │ EmissionRecord │  │  │  Embeddings)   │  │  (NASA,    │  │
│  │  │ Factory        │  │  │                │  │  CPCB)     │  │
│  │  │ AuditTrail     │  │  │                │  │            │  │
│  │  │ KnowledgeBase  │  │  │                │  │            │  │
│  │  └────────────────┘  │  └────────────────┘  └────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

### 3.2 API Endpoint Structure

**Base URL:** `http://localhost:3001/api`

#### Emission Management
- `POST /emissions/log` - Log daily emission data
- `GET /emissions/factory/:factoryId` - Retrieve emission history
- `GET /emissions/factory/:factoryId/today` - Get today's emissions
- `GET /emissions/factory/:factoryId/stats` - Aggregated statistics

#### RAG Query Engine
- `POST /rag/query` - Ask compliance question (RAG-powered response)
- `GET /rag/knowledge-base` - List available knowledge documents
- `POST /rag/knowledge-base` - Add new document to knowledge base

#### Reports & Export
- `GET /reports/monthly/:factoryId` - Generate monthly PDF report
- `GET /reports/yearly/:factoryId` - Generate annual PDF report
- `GET /reports/audit/:factoryId` - Generate audit trail PDF
- `GET /reports/excel/:factoryId` - Generate multi-sheet Excel workbook

#### Compliance Monitoring
- `GET /compliance/status/:factoryId` - Real-time compliance dashboard
- `GET /compliance/alerts/:factoryId` - Active alerts and warnings
- `POST /compliance/check` - Manual compliance verification

#### Audit Trails
- `GET /audit/:factoryId` - Retrieve audit logs
- `POST /audit/log` - Create audit trail entry

#### System Health
- `GET /health` - API health check and service status

---

### 3.3 Environment Configuration

**Required Environment Variables:**

```env
# Server Configuration
PORT=3001                              # Express server port
NODE_ENV=development                   # Environment (development/production)

# Database
MONGODB_URI=mongodb://localhost:27017/carbonlens  # MongoDB connection string
# OR use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/carbonlens

# AI Services
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx  # OpenAI API key for RAG

# CORS
CORS_ORIGIN=http://localhost:5173     # Frontend URL for CORS

# External Data Sources (Optional)
CPCB_BASE_URL=https://cpcb.nic.in
MOEFCC_BASE_URL=https://moef.gov.in
TNPCB_BASE_URL=https://tnpcb.gov.in
NASA_API_KEY=DEMO_KEY                  # NASA EOSDIS API key
```

**Security Note:** Never commit `.env` file to version control. Use `.env.example` as template.

---

## 4. Data Flow & Processing

### 4.1 Emission Data Entry Flow

```
User Input (Manual/Voice/OCR)
    ↓
Frontend Validation (React state)
    ↓
Emission Calculation (Frontend utility functions)
    ↓
HTTP POST /api/emissions/log
    ↓
Express Route Handler
    ↓
Mongoose Schema Validation
    ↓
MongoDB Insert (EmissionRecord collection)
    ↓
Audit Trail Creation (AuditTrail collection)
    ↓
Response with status + emission totals
    ↓
Frontend Dashboard Update
```

---

### 4.2 RAG Query Processing Flow

```
User Question Input
    ↓
HTTP POST /api/rag/query
    ↓
Generate Query Embedding (OpenAI text-embedding-3-small)
    ↓
Vector Similarity Search (MongoDB aggregation)
    ↓
Retrieve Top 5 Relevant Chunks (cosine similarity)
    ↓
Construct GPT-4 Prompt with Context
    ↓
OpenAI Chat Completion API Call
    ↓
Parse Response + Extract Source Citations
    ↓
Return {answer, sources[], confidence}
    ↓
Frontend Displays Answer with Expandable Sources
```

**Prompt Engineering:**
- System prompt emphasizes factual accuracy and source attribution
- Temperature set to 0.2 for deterministic responses
- Max tokens: 800 (balance between detail and cost)
- Context injection: Regulatory excerpts + user question

---

### 4.3 Report Generation Flow

```
User Clicks "Download Report"
    ↓
HTTP GET /api/reports/{type}/{factoryId}?params
    ↓
Query MongoDB for emission data
    ↓
Aggregate statistics (totals, averages, compliance status)
    ↓
Initialize PDFDocument or ExcelJS Workbook
    ↓
Render sections:
  - Professional header (logo, metadata)
  - Factory information
  - Emission summaries (tables)
  - Source-wise breakdown
  - Machine-level data
  - Compliance status
  - AI insights/recommendations
  - Carbon credit summary
  - Professional footer (confidentiality, page numbers)
    ↓
Stream PDF/Excel to HTTP response
    ↓
Browser triggers download
    ↓
Log report generation in AuditTrail
```

---

## 5. Security & Compliance

### 5.1 Security Measures

| **Layer** | **Implementation** | **Details** |
|-----------|-------------------|-------------|
| **API Security** | CORS middleware | Restrict origins to `CORS_ORIGIN` environment variable |
| **Input Validation** | Mongoose schema validation | Type checking, required fields, enum constraints |
| **SQL Injection** | N/A (NoSQL database) | Parameterized queries via Mongoose ODM |
| **XSS Protection** | React auto-escaping | JSX automatically escapes user input |
| **API Key Management** | Environment variables | Sensitive keys stored in `.env`, not version controlled |
| **Rate Limiting** | (Recommended) express-rate-limit | Protect against DDoS (not currently implemented) |
| **HTTPS** | (Production required) | Use reverse proxy (Nginx) with SSL certificate |
| **Data Encryption** | MongoDB encryption-at-rest | Enable on MongoDB Atlas or self-hosted |

**Security Audit Checklist:**
- ✅ Environment variables for sensitive data
- ✅ Mongoose schema validation
- ✅ CORS configuration
- ⚠️ Rate limiting (recommended addition)
- ⚠️ Authentication/Authorization (recommended for multi-tenant)
- ⚠️ API request logging (partially implemented)

---

### 5.2 Compliance Standards

**Regulatory Frameworks Supported:**

| **Standard** | **Authority** | **Scope** | **Implementation** |
|--------------|---------------|-----------|-------------------|
| **CPCB Standards** | Central Pollution Control Board (India) | National emission limits | Knowledge base, threshold monitoring |
| **TNPCB Guidelines** | Tamil Nadu PCB | State-specific regulations | Regional compliance rules |
| **MoEFCC Regulations** | Ministry of Environment, Forest & Climate Change | National environmental policy | RAG knowledge integration |
| **ISO 14001:2015** | International Organization for Standardization | Environmental Management Systems | Audit trail, documentation |
| **EU CBAM** | European Union | Carbon Border Adjustment Mechanism | Carbon intensity reporting |
| **BEE PAT Scheme** | Bureau of Energy Efficiency | Perform, Achieve, Trade | Energy efficiency tracking |

**Data Retention:** 7 years (as per Indian environmental regulations)  
**Audit Trail:** Immutable logs of all data modifications with timestamp, user ID, IP address  

---

## 6. Performance & Scalability

### 6.1 Performance Optimizations

| **Component** | **Optimization** | **Impact** |
|---------------|-----------------|-----------|
| **Frontend** | Vite HMR + React Fast Refresh | Sub-100ms hot reload during development |
| **API Responses** | MongoDB indexing | 10x faster queries on factoryId + date |
| **Vector Search** | MongoDB aggregation pipeline | Efficient cosine similarity computation |
| **PDF Generation** | Streaming response | Reduced memory footprint for large reports |
| **Static Assets** | Vite build optimization | Tree-shaking, code splitting, minification |
| **Database Queries** | Mongoose lean queries | 40% faster for read-only operations |

**Performance Targets:**
- API response time: <200ms (95th percentile)
- RAG query processing: 2-5 seconds (depends on OpenAI API)
- Report generation: 3-8 seconds (depends on data volume)
- Frontend bundle size: <500KB (gzipped)

---

### 6.2 Scalability Considerations

**Current Architecture:** Single-server deployment  
**Recommended Production Architecture:**

```
┌────────────────────────────────────────────────────────────┐
│                    Load Balancer (Nginx)                    │
│                       (HTTPS/SSL)                          │
└───────┬────────────────────────┬───────────────────────────┘
        │                        │
        ▼                        ▼
┌──────────────┐          ┌──────────────┐
│ Express API  │          │ Express API  │
│  Instance 1  │          │  Instance 2  │
│  (PM2/Docker)│          │  (PM2/Docker)│
└──────┬───────┘          └──────┬────────┘
       │                         │
       └────────┬────────────────┘
                ▼
    ┌──────────────────────────┐
    │  MongoDB Atlas Cluster   │
    │   (Replica Set M10+)     │
    └──────────────────────────┘
```

**Scaling Strategies:**

1. **Horizontal Scaling:** Deploy multiple API server instances behind load balancer
2. **Database Sharding:** Partition data by `factoryId` for large deployments
3. **Caching Layer:** Redis for frequently accessed data (emission summaries)
4. **CDN:** Serve static assets via CloudFront/Cloudflare
5. **Background Jobs:** Bull queue for report generation, embedding updates

**Estimated Capacity:**
- Single server: 100-500 concurrent users
- Clustered deployment: 5,000+ concurrent users (with MongoDB Atlas M30+)

---

## 7. Testing & Quality Assurance

### 7.1 Testing Stack (Recommended)

| **Type** | **Framework** | **Purpose** | **Status** |
|----------|---------------|-------------|-----------|
| **Unit Tests** | Jest + React Testing Library | Component and function testing | Not implemented |
| **Integration Tests** | Supertest | API endpoint testing | Not implemented |
| **E2E Tests** | Playwright or Cypress | Full user journey testing | Not implemented |
| **Linting** | ESLint | Code quality enforcement | Not configured |
| **Formatting** | Prettier | Code style consistency | Not configured |

**Testing Priority (Recommended Implementation Order):**
1. API endpoint tests (critical for data integrity)
2. Emission calculation unit tests (core business logic)
3. RAG query integration tests (OpenAI API mocking)
4. React component tests (UI behavior)

---

### 7.2 Code Quality Tools (Recommended)

```json
{
  "devDependencies": {
    "eslint": "^8.56.0",
    "eslint-plugin-react": "^7.33.2",
    "prettier": "^3.1.1",
    "jest": "^29.7.0",
    "supertest": "^6.3.3",
    "@testing-library/react": "^14.1.2"
  }
}
```

---

## 8. Deployment Guide

### 8.1 Production Deployment Checklist

**Pre-Deployment:**
- [ ] Update `NODE_ENV` to `production`
- [ ] Configure MongoDB Atlas or production MongoDB server
- [ ] Set up SSL certificate (Let's Encrypt or commercial CA)
- [ ] Configure reverse proxy (Nginx)
- [ ] Set up PM2 for process management
- [ ] Enable MongoDB encryption-at-rest
- [ ] Configure firewall rules (allow only 80/443)
- [ ] Set up backup strategy (daily MongoDB backups)
- [ ] Configure environment variables securely (vault/secrets manager)
- [ ] Enable API rate limiting
- [ ] Set up monitoring (PM2 monitoring, New Relic, or Prometheus)

**Build & Deploy:**
```bash
# Frontend
cd /PSG
npm install --production
npm run build
# Serve dist/ via Nginx or Express static middleware

# Backend
cd /PSG/backend
npm install --production
pm2 start server.js --name carbonlens-api
pm2 save
pm2 startup  # Configure auto-restart on reboot
```

---

### 8.2 Infrastructure Requirements

**Minimum Production Server Specs:**
- **CPU:** 2 vCPUs (4 vCPUs recommended)
- **RAM:** 4GB (8GB recommended)
- **Storage:** 50GB SSD (grows with emission data volume)
- **OS:** Ubuntu 22.04 LTS / Amazon Linux 2
- **Network:** 10 Mbps uplink (100 Mbps recommended)

**Recommended Cloud Providers:**
- AWS EC2 (t3.medium instance)
- Google Cloud Platform (n1-standard-2)
- DigitalOcean Droplet ($24/month tier)
- Azure Virtual Machine (B2s)

**MongoDB Atlas Tier:**
- Development: M0 (Free tier, up to 512MB)
- Production: M10+ (2GB RAM, $57/month, includes backups)

---

## 9. Monitoring & Maintenance

### 9.1 Monitoring Strategy

**Key Metrics to Track:**

| **Metric** | **Tool** | **Alert Threshold** |
|------------|----------|---------------------|
| API Response Time | PM2 monitoring / New Relic | >500ms (p95) |
| Error Rate | Application logs | >1% of requests |
| Database Query Time | MongoDB Atlas Performance Advisor | >200ms |
| OpenAI API Latency | Custom logging | >5 seconds |
| Disk Usage | OS monitoring | >80% capacity |
| Memory Usage | PM2 / htop | >85% of available RAM |
| CPU Usage | PM2 / htop | >80% sustained |

**Log Aggregation:**
- Winston or Bunyan for structured logging
- ELK Stack (Elasticsearch, Logstash, Kibana) for centralized logs
- CloudWatch Logs (AWS) or Stackdriver (GCP)

---

### 9.2 Maintenance Tasks

**Daily:**
- Monitor error logs
- Check OpenAI API usage and costs
- Verify backup completion

**Weekly:**
- Review database performance metrics
- Check disk space usage
- Update MongoDB indexes if needed
- Review security patches

**Monthly:**
- Update npm dependencies (`npm outdated`)
- Review and archive old audit logs
- Analyze API usage patterns
- Generate cost analysis report
- Database index optimization

**Quarterly:**
- Security audit (dependency vulnerabilities)
- Database backup restore test
- Disaster recovery drill
- Performance benchmarking
- Update knowledge base with new regulations

---

## 10. Known Limitations & Future Enhancements

### 10.1 Current Limitations

1. **Authentication:** No user authentication system (single-tenant assumption)
2. **Rate Limiting:** No API rate limiting implemented
3. **Testing:** No automated test suite
4. **Caching:** No caching layer for frequently accessed data
5. **Real-time Updates:** No WebSocket support for live emission monitoring
6. **Multi-tenancy:** Designed for single factory deployment
7. **Mobile App:** No native mobile application
8. **Offline Support:** Requires internet connectivity

---

### 10.2 Recommended Enhancements

**Phase 1 (Next 3 months):**
- [ ] Implement JWT-based authentication
- [ ] Add API rate limiting (express-rate-limit)
- [ ] Set up Jest test suite
- [ ] Configure ESLint + Prettier
- [ ] Add Redis caching layer

**Phase 2 (3-6 months):**
- [ ] Multi-tenant architecture (organization + factories)
- [ ] Role-based access control (RBAC)
- [ ] WebSocket integration for real-time dashboard
- [ ] Progressive Web App (PWA) for mobile access
- [ ] Advanced analytics (Spark integration)

**Phase 3 (6-12 months):**
- [ ] Machine learning models for predictive maintenance
- [ ] IoT sensor integration (MQTT protocol)
- [ ] Blockchain-based carbon credit verification
- [ ] Mobile app (React Native)
- [ ] Advanced visualization (D3.js/Plotly)

---

## 11. Third-Party Dependencies

### 11.1 Frontend Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",           // MIT License
    "react-dom": "^18.2.0"        // MIT License
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.1",  // MIT License
    "autoprefixer": "^10.4.27",        // MIT License
    "concurrently": "^8.2.2",          // MIT License
    "postcss": "^8.5.8",               // MIT License
    "tailwindcss": "^3.4.19",          // MIT License
    "vite": "^5.1.0"                   // MIT License
  }
}
```

**License Compliance:** All dependencies use MIT License (permissive, commercial-friendly)

---

### 11.2 Backend Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.2",       // MIT License
    "cors": "^2.8.5",           // MIT License
    "dotenv": "^16.3.1",        // BSD-2-Clause
    "mongoose": "^8.0.3",       // MIT License
    "openai": "^4.20.1",        // Apache-2.0
    "axios": "^1.6.2",          // MIT License
    "cheerio": "^1.0.0-rc.12",  // MIT License
    "pdf-parse": "^1.1.1",      // MIT License
    "exceljs": "^4.4.0",        // MIT License
    "pdfkit": "^0.13.0",        // MIT License
    "date-fns": "^3.0.6"        // MIT License
  }
}
```

**License Compliance:** All dependencies compatible with commercial use  
**Vulnerability Scanning:** Run `npm audit` regularly to identify security issues

---

## 12. API Costs & Resource Planning

### 12.1 OpenAI API Cost Estimation

**Pricing (as of Nov 2023):**
- `text-embedding-3-small`: $0.020 per 1M tokens
- `gpt-4-turbo`: $0.01 per 1K input tokens, $0.03 per 1K output tokens

**Monthly Usage Estimate (100 active factories):**

| **Operation** | **Monthly Volume** | **Tokens** | **Cost** |
|---------------|-------------------|-----------|----------|
| Embedding generation | 1,000 documents × 500 tokens | 500K | $0.01 |
| RAG queries | 10,000 queries × 2K input + 800 output | 28M | $340 |
| **Total** | | | **~$350/month** |

**Cost Optimization Strategies:**
- Cache common queries (reduce 30% of API calls)
- Use GPT-3.5-turbo for non-critical queries (10x cheaper)
- Implement query rate limiting per user
- Batch embedding generation during off-peak hours

---

### 12.2 MongoDB Atlas Cost

**Recommended Tier:** M10 ($57/month)
- 2 GB RAM
- 10 GB storage (expandable)
- Automated backups
- Point-in-time recovery

**Storage Growth Estimate:**
- EmissionRecord: ~2KB per document × 100 factories × 365 days = ~70MB/year
- KnowledgeBase: ~50MB (one-time)
- AuditTrail: ~1KB per entry × 50K entries/year = ~50MB/year

**5-Year Storage Projection:** ~500MB (well within M10 limits)

---

## 13. Glossary of Terms

| **Term** | **Definition** |
|----------|---------------|
| **RAG** | Retrieval-Augmented Generation - AI technique combining vector search with LLM generation |
| **Embedding** | Vector representation of text (1536 dimensions for OpenAI text-embedding-3-small) |
| **Cosine Similarity** | Measure of vector similarity (1 = identical, 0 = orthogonal, -1 = opposite) |
| **PDFKit** | Node.js library for programmatic PDF generation |
| **ExcelJS** | Node.js library for creating and manipulating Excel files |
| **Mongoose** | ODM (Object Document Mapper) for MongoDB, similar to ORM for SQL databases |
| **HMR** | Hot Module Replacement - Vite feature for instant code updates without full reload |
| **CPCB** | Central Pollution Control Board (India) |
| **TNPCB** | Tamil Nadu Pollution Control Board |
| **MoEFCC** | Ministry of Environment, Forest and Climate Change (India) |
| **CBAM** | Carbon Border Adjustment Mechanism (EU carbon tax on imports) |
| **BEE PAT** | Bureau of Energy Efficiency - Perform, Achieve, Trade scheme |
| **tCO₂e** | Tonnes of CO2 equivalent (standard unit for greenhouse gas emissions) |

---

## 14. Support & Documentation

### 14.1 Documentation Resources

- **Project README:** `/PSG/README.md` - Quick start guide
- **API Documentation:** (Recommended: Add Swagger/OpenAPI spec)
- **Knowledge Base Setup:** `/PSG/backend/scripts/dataCollector.js` - Data collection guide
- **Environment Setup:** `/PSG/backend/.env.example` - Configuration template

### 14.2 Support Channels

**For Development Issues:**
- GitHub Issues (if open-sourced)
- Internal bug tracking system
- Developer Slack channel

**For Compliance Questions:**
- CPCB Portal: https://cpcb.nic.in
- MoEFCC Website: https://moef.gov.in
- ISO 14001 Certification Body

---

## 15. Change Log

| **Version** | **Date** | **Changes** | **Author** |
|-------------|----------|-------------|-----------|
| 1.0 | 2026-03-06 | Initial technical documentation | Documentation Team |

---

## 16. Document Approval

**Reviewed By:**  
- Technical Lead: _________________  
- DevOps Engineer: _________________  
- QA Lead: _________________  
- Project Manager: _________________  

**Approved By:**  
- CTO: _________________  
- Date: _________________  

---

**Document Classification:** Internal Use  
**Confidentiality Level:** Confidential  
**Next Review Date:** June 6, 2026  

**Document Control:**  
- Filename: TECH_STACK_DOCUMENTATION.md  
- Location: /PSG/  
- Format: Markdown  
- Version Control: Git  

---

**END OF DOCUMENT**
