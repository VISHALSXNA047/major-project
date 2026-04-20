import api from './api';

const timetableService = {
  getTimetable: async (batch) => {
    const response = await api.get(`/timetable/${batch}`);
    return response.data;
  },

  getFacultyTimetable: async () => {
    const response = await api.get('/timetable/faculty');
    return response.data;
  },

  createSchedule: async (data) => {
    const response = await api.post('/timetable', data);
    return response.data;
  }
};

export default timetableService;
