# 🚀 Quick Start Guide - Get Running in 5 Minutes

## Prerequisites Check

Before starting, ensure you have:
- [ ] Node.js 18+ installed (`node --version`)
- [ ] MongoDB running OR MongoDB Atlas account
- [ ] OpenAI API key (get from platform.openai.com)

## Step-by-Step Setup

### 1️⃣ Install Dependencies (2 minutes)

```powershell
# Run automated setup
npm run setup
```

This installs all packages for both frontend and backend.

### 2️⃣ Configure Backend (1 minute)

Open `backend\.env` and add:

```env
MONGODB_URI=mongodb://localhost:27017/carbonlens
OPENAI_API_KEY=sk-your-actual-openai-key-here
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

**Don't have MongoDB locally?**
Use MongoDB Atlas (free):
1. Go to mongodb.com/atlas
2. Create free cluster
3. Get connection string
4. Use in `MONGODB_URI`

### 3️⃣ Seed Knowledge Base (1 minute)

```powershell
cd backend
npm run collect-data
```

Expected output:
```
📥 Collecting data from CPCB...
  ✅ Saved: "CPCB Emission Standards for Steel Industry" (12 chunks)
...
📊 Total Documents: 6, Total Chunks: 65
✅ Data collection complete!
```

### 4️⃣ Start Application (1 minute)

**Easy way (both servers at once):**
```powershell
npm run full-dev
```

**OR manual way (two terminals):**

Terminal 1:
```powershell
cd backend
npm run dev
```

Terminal 2:
```powershell
npm run dev
```

### 5️⃣ Access Application

Open browser:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001/health

## ✅ Test Everything Works

### Test 1: Landing Page
- Should see "CarbonLens" with industry options
- Steel Industry should be active

### Test 2: Dashboard
- Click "Enter Steel Industry Module"
- Fill in factory details
- Access dashboard with tabs

### Test 3: AI Advisor (RAG System)
Go to "AI Advisor" tab and ask:
```
"What are the CPCB emission limits for steel plants?"
```

You should get a detailed answer with sources!

### Test 4: Data Entry
1. Go to "Data Input" tab
2. Enter some numbers (e.g., electricity: 10000)
3. Save data
4. Check dashboard updates

### Test 5: Reports
1. Enter some emission data first
2. Go to browser: http://localhost:3001/api/reports/pdf/FAC-001
3. PDF should download automatically

## 🐛 Troubleshooting

### Issue: MongoDB connection error
```
Solution:
1. Check MongoDB is running: mongo --eval "db.version()"
2. Or use MongoDB Atlas connection string
```

### Issue: OpenAI API error
```
Solution:
1. Verify API key is correct in backend/.env
2. Check you have credits: platform.openai.com/account/billing
3. Ensure no quotes around the key
```

### Issue: RAG returns "No results"
```
Solution:
1. Run: cd backend && npm run collect-data
2. Check: mongo carbonlens --eval "db.knowledgebases.count()"
3. Should return 6 or more
```

### Issue: Frontend can't connect to backend
```
Solution:
1. Check backend is running on port 3001
2. Visit: http://localhost:3001/health
3. Should return: {"status": "healthy"}
```

### Issue: "npm run full-dev" doesn't work
```
Solution:
1. Install concurrently: npm install
2. Or start servers separately in two terminals
```

## 📝 What You Can Do Now

### Ask AI Questions (RAG)
Try these queries in the AI Advisor:
- "How do I calculate carbon credits in India?"
- "What is biomass co-firing and how much does it cost?"
- "What are the penalties for violating CPCB limits?"
- "बिजली के उत्सर्जन कारक क्या हैं?" (Hindi)

### Track Emissions
- Manual form entry
- OCR bill upload (simulated)
- Natural language: "आज हमने 500 लीटर डीजल इस्तेमाल की"

### Generate Reports
- Go to: http://localhost:3001/api/reports/pdf/FAC-001
- Or: http://localhost:3001/api/reports/excel/FAC-001

### Check Compliance
- API: http://localhost:3001/api/compliance/check/FAC-001
- Returns status for PCB, BEE, ISO 14001, CBAM

## 🎯 Common First Tasks

1. **Register your factory**
   - Click through landing → login
   - Fill factory details
   - Access dashboard

2. **Log today's emissions**
   - Data Input tab
   - Enter consumption values
   - Save & log

3. **Get AI recommendations**
   - AI Advisor tab
   - Ask: "How can I reduce emissions by 15%?"
   - Get technology recommendations with ROI

4. **Check compliance status**
   - Compliance tab
   - See real-time status vs regulations
   - View action items

5. **Export first report**
   - Use browser URL for PDF/Excel
   - Or implement export buttons in UI

## 💡 Pro Tips

1. **Use Natural Language Input**
   - Type in Hindi/Tamil/English
   - "हमने आज 300 यूनिट बिजली इस्तेमाल की"
   - System extracts and auto-fills

2. **Ask Specific Questions**
   - Better: "What is the capital cost of a Top Gas Recovery Turbine?"
   - Vs: "Tell me about TRT"

3. **Check Audit Trails**
   - Visit: http://localhost:3001/api/audit/FAC-001
   - See all your actions logged

4. **Monitor API Health**
   - Visit: http://localhost:3001/health
   - Check database and RAG status

## 📊 Expected Performance

- **Data Collection**: ~45 seconds (6 documents, 65 chunks)
- **RAG Query**: ~2-3 seconds (embedding + retrieval + GPT-4)
- **Report Generation**: ~1-2 seconds (PDF/Excel)
- **Data Save**: <500ms (calculation + MongoDB)

## 🎉 Success Indicators

You know everything is working when:
- ✅ Landing page loads with styling
- ✅ Dashboard shows emission metrics
- ✅ AI Advisor returns answers with sources
- ✅ Reports download successfully
- ✅ Data persists after page refresh
- ✅ Backend logs show no errors

## 🆘 Still Having Issues?

1. **Check logs**
   - Backend: Look at terminal running backend
   - Frontend: Open browser DevTools (F12) → Console

2. **Verify files**
   - backend/.env exists with API keys
   - MongoDB is accessible
   - node_modules folders exist

3. **Clean restart**
   ```powershell
   # Kill all node processes
   taskkill /f /im node.exe
   
   # Restart everything
   npm run full-dev
   ```

4. **Check documentation**
   - README.md - Main guide
   - backend/README.md - API details
   - IMPLEMENTATION_COMPLETE.md - Feature list

## 📞 Quick Reference

| What | Where |
|------|-------|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3001 |
| Health Check | http://localhost:3001/health |
| Example PDF | http://localhost:3001/api/reports/pdf/FAC-001 |
| RAG Query | POST http://localhost:3001/api/rag/query |
| MongoDB | mongodb://localhost:27017/carbonlens |

---

**Ready to track emissions with AI-powered insights!** 🌿

If you encounter any issues, check the error messages - they're designed to be helpful!
