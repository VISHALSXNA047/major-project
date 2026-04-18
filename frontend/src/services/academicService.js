import api from './api';

const academicService = {
  // Attendance
  getStudentAttendance: async () => {
    const response = await api.get('/attendance/report');
    return response.data; // data: { overallPercentage, subjectWise: [] }
  },
  
  markAttendance: async (attendanceData) => {
    const response = await api.post('/attendance/mark', attendanceData);
    return response.data;
  },

  // Marks
  getStudentMarks: async () => {
    const response = await api.get('/marks/me');
    return response.data;
  },

  addMarks: async (marksData) => {
    const response = await api.post('/marks/add', marksData);
    return response.data;
  },

  // Fees
  getFeeSummary: async () => {
    const response = await api.get('/fees/me');
    return response.data;
  }
};

export default academicService;
