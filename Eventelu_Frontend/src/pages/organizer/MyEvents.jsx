import React, { useEffect, useState } from 'react';
import { 
  Edit3, Trash2, Plus, Calendar, MapPin, Search, 
  BarChart3, CheckCircle, Clock, Filter, AlertCircle, Loader2 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosClient from '../../api/axiosClient';

const STORAGE_URL = 'http://127.0.0.1:8000/storage/';

export default function MyEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({ total: 0, active: 0, ended: 0 });

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const response = await axiosClient.get('/my-events');
      const data = response.data;
      setEvents(data);

      const now = new Date();
      const active = data.filter(e => new Date(e.start_time) > now).length;
      setStats({
        total: data.length,
        active: active,
        ended: data.length - active
      });

    } catch (error) {
      console.error("Gagal ambil event:", error);
      toast.error("Gagal memuat data event.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus event ini? Data pendaftar juga akan hilang.")) return;
    const toastId = toast.loading('Menghapus event...');
    try {
        await axiosClient.delete(`/events/${id}`);
        const updatedEvents = events.filter(event => event.id !== id);
        setEvents(updatedEvents);
        
        const now = new Date();
        const active = updatedEvents.filter(e => new Date(e.start_time) > now).length;
        setStats({
            total: updatedEvents.length,
            active: active,
            ended: updatedEvents.length - active
        });

        toast.success("Event berhasil dihapus.", { id: toastId });
    } catch (error) {
        console.error(error);
        toast.error("Gagal menghapus event.", { id: toastId });
    }
  };

  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- LOADING STYLE BARU (SERAGAM) ---
  if (loading) return (
    <div className="flex justify-center items-center h-[70vh]">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 pb-10">
      
      {/* 1. HEADER & SUMMARY CARDS */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-end gap-4">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Manajemen Event</h1>
                <p className="text-gray-500 mt-1">Kelola jadwal dan publikasi acaramu.</p>
            </div>
            <Link 
                to="/dashboard/create-event" 
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 flex items-center gap-2 transition transform hover:-translate-y-0.5"
            >
                <Plus size={20} /> Buat Event Baru
            </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                    <BarChart3 size={24} />
                </div>
                <div>
                    <p className="text-gray-500 text-sm font-medium">Total Event</p>
                    <h3 className="text-2xl font-bold text-gray-800">{stats.total}</h3>
                </div>
            </div>
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-green-50 text-green-600 rounded-2xl">
                    <CheckCircle size={24} />
                </div>
                <div>
                    <p className="text-gray-500 text-sm font-medium">Event Aktif</p>
                    <h3 className="text-2xl font-bold text-gray-800">{stats.active}</h3>
                </div>
            </div>
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="p-3 bg-gray-100 text-gray-500 rounded-2xl">
                    <Clock size={24} />
                </div>
                <div>
                    <p className="text-gray-500 text-sm font-medium">Selesai</p>
                    <h3 className="text-2xl font-bold text-gray-800">{stats.ended}</h3>
                </div>
            </div>
        </div>
      </div>

      {/* 2. SEARCH & TOOLBAR */}
      <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-2">
        <div className="relative flex-1">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
                type="text" 
                placeholder="Cari berdasarkan nama event..." 
                className="w-full pl-12 pr-4 py-3 bg-transparent border-none focus:ring-0 text-gray-700 placeholder-gray-400"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="h-full w-px bg-gray-200 hidden md:block"></div>
        <button className="flex items-center justify-center gap-2 px-6 py-3 text-gray-600 font-medium hover:bg-gray-50 rounded-xl transition">
            <Filter size={18} /> Filter
        </button>
      </div>

      {/* 3. EVENT LIST */}
      <div className="space-y-4">
        {filteredEvents.length > 0 ? (
            filteredEvents.map((event) => {
                const isUpcoming = new Date(event.start_time) > new Date();
                
                return (
                    <div key={event.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row items-start md:items-center gap-6 hover:shadow-md transition duration-300 group">
                        
                        <div className="w-full md:w-24 h-24 rounded-2xl bg-gray-100 overflow-hidden flex-shrink-0 relative">
                            {event.poster ? (
                                <img src={`${STORAGE_URL}${event.poster}`} className="w-full h-full object-cover" alt="Poster" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <BarChart3 size={24} />
                                </div>
                            )}
                            {!isUpcoming && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                    <span className="text-white text-xs font-bold uppercase">Selesai</span>
                                </div>
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-1">
                                <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition truncate">
                                    {event.title}
                                </h3>
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                                    isUpcoming 
                                    ? 'bg-green-50 text-green-600 border-green-100' 
                                    : 'bg-gray-50 text-gray-500 border-gray-200'
                                }`}>
                                    {isUpcoming ? 'Aktif' : 'Berakhir'}
                                </span>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-1 gap-x-4 text-sm text-gray-500">
                                <div className="flex items-center gap-2">
                                    <Calendar size={14} className="text-indigo-400" />
                                    <span>{new Date(event.start_time).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
                                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                    <span>{new Date(event.start_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <MapPin size={14} className="text-red-400" />
                                    <span className="truncate">{event.location}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-6 border-l border-gray-100 pl-6 md:pl-0 md:border-none">
                            <div className="text-right hidden md:block">
                                <p className="text-xs text-gray-400 font-bold uppercase">Harga Tiket</p>
                                <p className="font-bold text-gray-800">
                                    {event.is_free ? 'GRATIS' : `Rp ${parseInt(event.htm).toLocaleString('id-ID')}`}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 w-full md:w-auto mt-2 md:mt-0 border-t md:border-t-0 border-gray-100 pt-4 md:pt-0">
                            <Link 
                                to={`/dashboard/events/${event.id}/edit`} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-100 transition"
                            >
                                <Edit3 size={16} /> <span className="md:hidden">Edit</span>
                            </Link>
                            <button 
                                onClick={() => handleDelete(event.id)}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition"
                            >
                                <Trash2 size={16} /> <span className="md:hidden">Hapus</span>
                            </button>
                        </div>

                    </div>
                );
            })
        ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle size={32} className="text-gray-400" />
                </div>
                <h3 className="text-gray-800 font-bold mb-1">Belum ada event</h3>
                <p className="text-gray-500 text-sm mb-6">Mulai buat event pertamamu sekarang!</p>
                <Link to="/dashboard/create-event" className="inline-block text-indigo-600 font-bold hover:underline">
                    + Buat Event Baru
                </Link>
            </div>
        )}
      </div>
    </div>
  );
}