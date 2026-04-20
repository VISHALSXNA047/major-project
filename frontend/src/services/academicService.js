import api from './api';

const academicService = {
  // ... existing methods ...
  getStudentAttendance: async (studentId = null) => {
    const url = studentId ? `/attendance/report/${studentId}` : '/attendance/report';
    const response = await api.get(url);
    return response.data;
  },
  
  markAttendance: async (attendanceData) => {
    const response = await api.post('/attendance/mark', attendanceData);
    return response.data;
  },

  getDailyAttendance: async (subjectId, date) => {
    const response = await api.get('/attendance/daily', { params: { subjectId, date } });
    return response.data;
  },

  getStudentMarks: async (studentId = null) => {
    const url = studentId ? `/marks/report/${studentId}` : '/marks/report';
    const response = await api.get(url);
    return response.data;
  },

  addMarks: async (marksData) => {
    const response = await api.post('/marks', marksData);
    return response.data;
  },

  // Fees
  getFeeSummary: async (studentId = null) => {
    const url = studentId ? `/fees/summary/${studentId}` : '/fees/my-summary';
    const response = await api.get(url);
    return response.data;
  },

  getAllFeeAccounts: async (params) => {
    const response = await api.get('/fees/accounts', { params });
    return response.data;
  },

  recordFeeTransaction: async (txnData) => {
    const response = await api.post('/fees/transaction', txnData);
    return response.data;
  }
};

export default academicService;
