import api from './api';

const academicService = {
  // Attendance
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

  // Marks
  getStudentMarks: async (studentId = null) => {
    const url = studentId ? `/marks/report/${studentId}` : '/marks/report';
    const response = await api.get(url);
    return response.data;
  },

  addMarks: async (marksData) => {
    // marksData can be a single object or an array
    const response = await api.post('/marks', marksData);
    return response.data;
  },

  overrideMarks: async (marksId, data) => {
    const response = await api.patch(`/marks/override/${marksId}`, data);
    return response.data;
  },

  // Fees
  getFeeSummary: async () => {
    const response = await api.get('/fees/my-summary');
    return response.data;
  }
};

export default academicService;
