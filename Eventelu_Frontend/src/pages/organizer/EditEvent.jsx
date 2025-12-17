import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function EditEvent() {
  const { id } = useParams(); // Ambil ID dari URL
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    title: '', description: '', location: '', start_time: '',
    quota: '', is_free: false, htm: '', poster: null
  });

  // 1. Ambil Data Lama saat halaman dibuka
  useEffect(() => {
    axiosClient.get(`/events/${id}`)
        .then(({ data }) => {
            setFormData({
                title: data.title,
                description: data.description || '',
                location: data.location || '',
                start_time: data.start_time, // Pastikan format YYYY-MM-DDTHH:MM cocok
                quota: data.quota || '',
                is_free: Boolean(data.is_free),
                htm: data.htm || '',
                poster: null // Poster biarkan null, kalau user gak upload berarti pakai yg lama
            });
            setLoading(false);
        })
        .catch(() => alert("Gagal memuat data event"));
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleFileChange = (e) => setFormData({ ...formData, poster: e.target.files[0] });

  // 2. Proses Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    
    // Teknik Laravel: Gunakan POST tapi nipu pakai _method: PUT agar gambar terbaca
    data.append('_method', 'PUT'); 

    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('location', formData.location);
    data.append('start_time', formData.start_time);
    data.append('quota', formData.quota);
    data.append('is_free', formData.is_free ? 1 : 0);
    if (!formData.is_free) data.append('htm', formData.htm);
    if (formData.poster) data.append('poster', formData.poster);

    try {
      await axiosClient.post(`/events/${id}`, data, { // Perhatikan: pakai POST
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Event berhasil diperbarui!');
      navigate('/dashboard/my-events');
    } catch (err) {
      alert('Gagal update event.');
      console.error(err);
    }
  };

  if (loading) return <div>Loading data...</div>;

  return (
    <div className="p-6 max-w-2xl mx-auto bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Event</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Form Input sama persis seperti CreateEvent, hanya value diambil dari formData */}
        <div>
          <label className="block text-sm font-medium text-gray-700">Nama Event</label>
          <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full border p-2 rounded" required />
        </div>
        
        {/* ... (Kamu bisa copy input Description, Location, dll dari CreateEvent.jsx di sini) ... */}
        {/* Supaya tidak kepanjangan, saya singkat. Tapi pastikan semua input ada ya! */}
        
        <div>
            <label className="block text-sm font-medium text-gray-700">Waktu Mulai</label>
            <input type="datetime-local" name="start_time" value={formData.start_time} onChange={handleChange} className="w-full border p-2 rounded" />
        </div>

        <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Update Event</button>
      </form>
    </div>
  );
}