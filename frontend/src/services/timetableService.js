import api from './api';

const timetableService = {
  getMyTimetable: async (batch) => {
    const response = await api.get('/timetable', { params: { batch } });
    return response.data;
  },

  getBatchTimetable: async (batch) => {
    const response = await api.get(`/timetable/${batch}`);
    return response.data;
  },

  createSchedule: async (data) => {
    const response = await api.post('/timetable', data);
    return response.data;
  }
};

export default timetableService;
