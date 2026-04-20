import api from './api';

const attendanceService = {
  markAttendance: async (attendanceRecords) => {
    // attendanceRecords: Array of { student, subject, date, status }
    const response = await api.post('/attendance/mark', attendanceRecords);
    return response.data;
  },

  getReport: async (studentId) => {
    const url = studentId ? `/attendance/report/${studentId}` : '/attendance/report';
    const response = await api.get(url);
    return response.data;
  }
};

export default attendanceService;
