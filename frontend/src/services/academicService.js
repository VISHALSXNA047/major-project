import api from './api';

const academicService = {
  // Attendance
  getStudentAttendance: async (studentId = null) => {
    const url = studentId ? `/attendance/report/${studentId}` : '/attendance/report';
    const response = await api.get(url);
    return response.data; // data: { overallPercentage, subjectWise: [] }
  },
  
  markAttendance: async (attendanceData) => {
    const response = await api.post('/attendance/mark', attendanceData);
    return response.data;
  },

  // Marks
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
  getFeeSummary: async () => {
    const response = await api.get('/fees/my-summary');
    return response.data;
  }
};

export default academicService;
