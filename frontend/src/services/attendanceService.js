import api from './api';

const attendanceService = {
  markAttendance: async (attendanceData) => {
    const response = await api.post('/attendance/mark', attendanceData);
    return response.data;
  },

  getReport: async (studentId = null) => {
    const url = studentId ? `/attendance/report/${studentId}` : '/attendance/report';
    const response = await api.get(url);
    return response.data;
  },

  getDailyAttendance: async (subjectId, date) => {
    const response = await api.get('/attendance/daily', { params: { subjectId, date } });
    return response.data;
  },

  getStudents: async (params) => {
    const response = await api.get('/users', { params: { role: 'STUDENT', ...params } });
    return response.data;
  }
};

export default attendanceService;
