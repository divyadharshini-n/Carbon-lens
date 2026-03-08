// API Service for CarbonLens Backend Integration

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'API request failed');
    }
    
    return data;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

// ============================================================
// EMISSION APIs
// ============================================================

export const emissionAPI = {
  // Save emission data
  save: async (emissionData) => {
    return apiCall('/api/emissions/save', {
      method: 'POST',
      body: JSON.stringify(emissionData),
    });
  },
  
  // Get emission history
  getHistory: async (factoryId, days = 30) => {
    return apiCall(`/api/emissions/history/${factoryId}?days=${days}`);
  },
  
  // Get daily summary
  getSummary: async (factoryId) => {
    return apiCall(`/api/emissions/summary/${factoryId}`);
  },
};

// ============================================================
// RAG APIs (AI Advisor)
// ============================================================

export const ragAPI = {
  // Query RAG system
  query: async (question, factoryId, industry = 'steel', language = 'en') => {
    return apiCall('/api/rag/query', {
      method: 'POST',
      body: JSON.stringify({ question, factoryId, industry, language }),
    });
  },
  
  // Get knowledge base stats
  getStats: async () => {
    return apiCall('/api/rag/knowledge/stats');
  },
};

// ============================================================
// COMPLIANCE APIs
// ============================================================

export const complianceAPI = {
  // Check current compliance
  check: async (factoryId) => {
    return apiCall(`/api/compliance/check/${factoryId}`);
  },
  
  // Get compliance history
  getHistory: async (factoryId, days = 30) => {
    return apiCall(`/api/compliance/history/${factoryId}?days=${days}`);
  },
};

// ============================================================
// REPORT APIs
// ============================================================

export const reportAPI = {
  // Generate PDF report
  getPDF: (factoryId, startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    window.open(`${API_BASE_URL}/api/reports/pdf/${factoryId}?${params.toString()}`, '_blank');
  },
  
  // Generate Excel report
  getExcel: (factoryId, startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    window.open(`${API_BASE_URL}/api/reports/excel/${factoryId}?${params.toString()}`, '_blank');
  },
};

// ============================================================
// AUDIT APIs
// ============================================================

export const auditAPI = {
  // Get audit trail
  getTrail: async (factoryId, options = {}) => {
    const params = new URLSearchParams(options);
    return apiCall(`/api/audit/${factoryId}?${params.toString()}`);
  },
  
  // Get audit statistics
  getStats: async (factoryId, days = 30) => {
    return apiCall(`/api/audit/${factoryId}/stats?days=${days}`);
  },
};

// ============================================================
// HEALTH CHECK
// ============================================================

export const healthAPI = {
  check: async () => {
    return apiCall('/health');
  },
};

export default {
  emission: emissionAPI,
  rag: ragAPI,
  compliance: complianceAPI,
  report: reportAPI,
  audit: auditAPI,
  health: healthAPI,
};
