import api from './api';

const feeService = {
  getMySummary: async () => {
    const response = await api.get('/fees/my-summary');
    return response.data;
  },

  getStudentSummary: async (studentId) => {
    const response = await api.get(`/fees/summary/${studentId}`);
    return response.data;
  },

  addTransaction: async (data) => {
    const response = await api.post('/fees/transaction', data);
    return response.data;
  }
};

export default feeService;
