import api from './api';

const marksService = {
  getStudentMarks: async (studentId) => {
    const url = studentId ? `/marks/${studentId}` : '/marks';
    const response = await api.get(url);
    return response.data;
  },

  addMarks: async (marksData) => {
    const response = await api.post('/marks', marksData);
    return response.data;
  },

  overrideMarks: async (marksId, data) => {
    const response = await api.patch(`/marks/override/${marksId}`, data);
    return response.data;
  }
};

export default marksService;
