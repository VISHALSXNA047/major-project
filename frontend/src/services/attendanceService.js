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

  // Extension for Faculty: Get students list for marking attendance
  getStudentsByDept: async (deptId) => {
    const response = await api.get('/users', { params: { role: 'STUDENT', departmentId: deptId } });
    return response.data;
  }
};

export default attendanceService;
