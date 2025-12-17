import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, MapPin, Type, Image as ImageIcon, 
  Users, DollarSign, UploadCloud, X, ArrowLeft 
} from 'lucide-react';
import toast from 'react-hot-toast';
import axiosClient from '../../api/axiosClient';

export default function CreateEvent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [minDateTime, setMinDateTime] = useState('');

  // 1. LOGIKA TANGGAL: Hitung waktu sekarang agar user tidak pilih masa lalu
  useEffect(() => {
    const now = new Date();
    // Format ke string lokal: YYYY-MM-DDTHH:MM
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    const currentDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    setMinDateTime(currentDateTime);
  }, []);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    start_time: '',
    quota: '',
    is_free: false,
    htm: '',
    poster: null 
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, poster: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setFormData({ ...formData, poster: null });
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('location', formData.location);
    data.append('start_time', formData.start_time);
    data.append('quota', formData.quota);
    data.append('is_free', formData.is_free ? 1 : 0); 
    
    if (!formData.is_free) {
        data.append('htm', formData.htm);
    }
    
    if (formData.poster) {
        data.append('poster', formData.poster);
    }

    try {
      await axiosClient.post('/events', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      toast.success('Event berhasil dibuat! Siap dipublikasikan.');
      navigate('/dashboard/my-events'); 

    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.errors) {
        toast.error("Mohon lengkapi data yang wajib diisi.");
      } else {
        toast.error("Terjadi kesalahan pada server.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-10">
      
      {/* Tombol Kembali */}
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition">
        <ArrowLeft size={20} className="mr-2" /> Kembali
      </button>

      <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* KOLOM KIRI: Form Input */}
          <div className="flex-1 w-full">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                    <h1 className="text-xl font-bold text-gray-800">Buat Event Baru</h1>
                    <p className="text-sm text-gray-500">Lengkapi detail acara semenarik mungkin.</p>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                
                {/* Judul */}
                <div>
                    <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                        <Type size={18} className="mr-2 text-blue-500" /> Nama Event
                    </label>
                    <input 
                        type="text" name="title" value={formData.title} onChange={handleChange}
                        placeholder="Contoh: Festival Musik Kampus 2025"
                        className="w-full p-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition" required 
                    />
                </div>

                {/* Deskripsi */}
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Deskripsi</label>
                    <textarea 
                        name="description" value={formData.description} onChange={handleChange}
                        placeholder="Ceritakan keseruan acaramu di sini..."
                        className="w-full p-3 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 transition h-32 resize-none"
                    ></textarea>
                </div>

                {/* Grid Waktu & Tempat */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                            <MapPin size={18} className="mr-2 text-red-500" /> Lokasi
                        </label>
                        <input 
                            type="text" name="location" value={formData.location} onChange={handleChange}
                            placeholder="Gedung / Link Zoom"
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 transition" 
                        />
                    </div>
                    <div>
                        <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                            <Calendar size={18} className="mr-2 text-orange-500" /> Waktu Mulai
                        </label>
                        {/* INPUT TANGGAL DENGAN PROTEKSI */}
                        <input 
                            type="datetime-local" 
                            name="start_time" 
                            value={formData.start_time} 
                            onChange={handleChange}
                            min={minDateTime} // <--- INI KUNCINYA
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 transition cursor-pointer" required
                        />
                        <p className="text-xs text-gray-400 mt-1">*Tidak bisa pilih tanggal lampau</p>
                    </div>
                </div>

                {/* Grid Kuota & Harga */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                            <Users size={18} className="mr-2 text-green-500" /> Kuota
                        </label>
                        <input 
                            type="number" name="quota" value={formData.quota} onChange={handleChange}
                            placeholder="0"
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 transition"
                        />
                    </div>
                    
                    {/* Toggle Harga */}
                    <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-bold text-gray-700">Tiket Berbayar?</span>
                            <div className="flex items-center">
                                <span className={`text-xs font-bold mr-2 ${formData.is_free ? 'text-green-600' : 'text-gray-400'}`}>
                                    {formData.is_free ? 'GRATIS' : 'BAYAR'}
                                </span>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={!formData.is_free} 
                                        onChange={(e) => setFormData({...formData, is_free: !e.target.checked})}
                                        className="sr-only peer" 
                                    />
                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                </label>
                            </div>
                        </div>

                        {!formData.is_free && (
                            <div className="relative animate-fade-in">
                                <span className="absolute left-3 top-3 text-gray-500 font-bold">Rp</span>
                                <input 
                                    type="number" name="htm" value={formData.htm} onChange={handleChange}
                                    placeholder="0"
                                    className="w-full pl-10 p-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                                />
                            </div>
                        )}
                    </div>
                </div>

                <button 
                    type="submit" disabled={loading}
                    className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition transform active:scale-95 disabled:bg-gray-400 mt-4"
                >
                    {loading ? 'Sedang Memproses...' : 'Buat Event Sekarang'}
                </button>

                </form>
            </div>
          </div>

          {/* KOLOM KANAN: Upload Poster */}
          <div className="w-full md:w-80 flex-shrink-0">
             <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-6">
                <label className="flex items-center text-sm font-bold text-gray-700 mb-4">
                    <ImageIcon size={18} className="mr-2 text-purple-500" /> Poster Event
                </label>

                {!preview ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-2xl h-64 flex flex-col items-center justify-center text-center p-4 hover:bg-blue-50 hover:border-blue-400 transition cursor-pointer relative group">
                        <input 
                            type="file" onChange={handleFileChange} accept="image/*"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="bg-blue-100 p-4 rounded-full mb-3 group-hover:scale-110 transition">
                            <UploadCloud size={32} className="text-blue-600" />
                        </div>
                        <p className="text-sm font-medium text-gray-600">Klik untuk upload</p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG (Max 2MB)</p>
                    </div>
                ) : (
                    <div className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-md group">
                        <img src={preview} alt="Preview" className="w-full h-auto object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                            <button 
                                onClick={removeImage}
                                className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition transform hover:scale-110"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    </div>
                )}
                
                <div className="mt-6 bg-blue-50 p-4 rounded-xl">
                    <h4 className="text-xs font-bold text-blue-800 uppercase mb-2">Tips Organizer</h4>
                    <ul className="text-xs text-blue-700 space-y-1 list-disc pl-4">
                        <li>Gunakan poster rasio 1:1 atau 4:3.</li>
                        <li>Judul singkat & jelas menarik lebih banyak peserta.</li>
                        <li>Pastikan lokasi & waktu akurat.</li>
                    </ul>
                </div>
             </div>
          </div>

      </div>
    </div>
  );
}