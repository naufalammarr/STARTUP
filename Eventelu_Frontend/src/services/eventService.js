import api from '../api/axiosClient';

export const eventService = {
  getAllEvents: async () => {
    const { data } = await api.get('/events');
    return data;
  },
  getEventDetail: async (id) => {
    const { data } = await api.get(`/events/${id}`);
    return data;
  },
  createEvent: async (formData) => {
    // Content-Type multipart/form-data otomatis dihandle axios jika ada file
    const { data } = await api.post('/events', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  }
};