import React, { useEffect, useState } from 'react';
import { 
  Calendar, Ticket, TrendingUp, Wallet, 
  ArrowRight, Clock, MapPin, Search, Loader2 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

// Ganti sesuai URL backend kamu
const STORAGE_URL = 'http://127.0.0.1:8000/storage/';

export default function Dashboard() {
  const [stats, setStats] = useState({
    joinedEvents: 0,
    upcomingEvents: 0,
    totalSpent: 0
  });
  const [myTickets, setMyTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
        const userRes = await axiosClient.get('/user');
        setUser(userRes.data);

        const ticketRes = await axiosClient.get('/my-tickets');
        const tickets = ticketRes.data;
        setMyTickets(tickets);

        const joined = tickets.length;
        const spent = tickets.reduce((total, ticket) => {
            const price = ticket.event?.is_free ? 0 : (ticket.event?.htm || 0);
            return total + parseInt(price);
        }, 0);
        
        const upcoming = tickets.filter(ticket => {
            if (!ticket.event?.start_time) return false;
            return new Date(ticket.event.start_time) > new Date();
        }).length;

        setStats({ joinedEvents: joined, upcomingEvents: upcoming, totalSpent: spent });
        
    } catch (error) {
        console.error("Gagal mengambil data dashboard:", error);
    } finally {
        setLoading(false);
    }
  };

  // --- LOADING STYLE BARU (SERAGAM) ---
  if (loading) return (
    <div className="flex justify-center items-center h-[70vh]">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 pb-10">
      
      {/* 1. HERO BANNER */}
      <div className="relative bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl overflow-hidden">
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-64 h-64 rounded-full bg-white opacity-10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-10 -mb-10 w-40 h-40 rounded-full bg-indigo-400 opacity-20 blur-2xl"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
                <h1 className="text-3xl font-bold mb-2">Halo, {user?.name}! 👋</h1>
                <p className="text-indigo-100 opacity-90 max-w-lg">
                    Siap untuk pengalaman seru hari ini? Cek jadwal eventmu atau temukan kegiatan baru yang menarik di kampus.
                </p>
            </div>
            <Link to="/" className="bg-white text-indigo-700 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition shadow-lg flex items-center gap-2">
                <Search size={18} /> Cari Event Baru
            </Link>
        </div>
      </div>

      {/* 2. STATISTIK */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-indigo-600" /> Ringkasan Aktivitas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard 
                icon={Ticket} label="Total Event Diikuti" value={stats.joinedEvents} 
                desc="Tiket yang kamu miliki" color="bg-blue-500" 
            />
            <StatCard 
                icon={Calendar} label="Event Akan Datang" value={stats.upcomingEvents} 
                desc="Segera hadir" color="bg-orange-500" 
            />
            <StatCard 
                icon={Wallet} label="Total Pengeluaran" value={`Rp ${stats.totalSpent.toLocaleString('id-ID')}`} 
                desc="Investasi pengalaman" color="bg-emerald-500" 
            />
        </div>
      </div>

      {/* 3. TIKET TERBARU */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Kolom Kiri */}
        <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-end">
                <h2 className="text-lg font-bold text-gray-800">Tiket Terbaru Anda</h2>
                <Link to="/dashboard/tickets" className="text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center">
                    Lihat Semua <ArrowRight size={16} className="ml-1" />
                </Link>
            </div>

            {myTickets.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-10 text-center">
                    <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Ticket size={24} className="text-gray-400" />
                    </div>
                    <p className="text-gray-500">Belum ada tiket aktif.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {myTickets.slice(0, 3).map((ticket) => (
                        <div key={ticket.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 hover:shadow-md transition group">
                            <div className="w-24 h-24 flex-shrink-0 bg-gray-200 rounded-xl overflow-hidden">
                                {ticket.event?.poster ? (
                                    <img 
                                        src={`${STORAGE_URL}${ticket.event.poster}`} 
                                        className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                                        alt="Poster"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
                                        <Calendar size={20} />
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 flex flex-col justify-center">
                                <h3 className="font-bold text-gray-800 text-lg line-clamp-1">{ticket.event?.title}</h3>
                                <div className="text-sm text-gray-500 space-y-1 mt-1">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-indigo-500" />
                                        <span>{new Date(ticket.event?.start_time).toLocaleDateString('id-ID', { dateStyle: 'full' })}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-indigo-500" />
                                        <span>{new Date(ticket.event?.start_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin size={14} className="text-indigo-500" />
                                        <span className="line-clamp-1">{ticket.event?.location}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col justify-between items-end">
                                <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                                    Terdaftar
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

        {/* Kolom Kanan: Quick Actions */}
        <div className="space-y-6">
            <h2 className="text-lg font-bold text-gray-800">Aksi Cepat</h2>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
                 <Link to="/" className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition border border-transparent hover:border-gray-200">
                    <div className="bg-purple-100 p-3 rounded-lg text-purple-600">
                        <Search size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-800 text-sm">Jelajahi Event</h4>
                        <p className="text-xs text-gray-500">Cari event menarik lainnya</p>
                    </div>
                 </Link>
                 
                 <Link to="/dashboard/tickets" className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition border border-transparent hover:border-gray-200">
                    <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
                        <Ticket size={20} />
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-800 text-sm">Cek Tiket Saya</h4>
                        <p className="text-xs text-gray-500">Lihat QR Code tiketmu</p>
                    </div>
                 </Link>
            </div>

            <div className="bg-indigo-900 rounded-2xl p-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-20 h-20 bg-white opacity-10 rounded-full -mr-10 -mt-5"></div>
                <h3 className="font-bold text-lg mb-2 relative z-10">Ingin jadi Organizer?</h3>
                <p className="text-indigo-200 text-sm mb-4 relative z-10">Buat eventmu sendiri dan atur pendaftaran dengan mudah.</p>
                <Link to="/dashboard/create-event" className="inline-block bg-white text-indigo-900 px-4 py-2 rounded-lg text-sm font-bold shadow hover:bg-gray-100 transition relative z-10">
                    Buat Event Sekarang
                </Link>
            </div>
        </div>

      </div>
    </div>
  );
}

const StatCard = ({ icon: Icon, label, value, desc, color }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between hover:shadow-md transition duration-300">
    <div>
      <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
      <h3 className="text-2xl font-extrabold text-gray-800">{value}</h3>
      <p className="text-xs text-gray-400 mt-1">{desc}</p>
    </div>
    <div className={`p-3 rounded-xl ${color} shadow-lg shadow-gray-200`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
  </div>
);