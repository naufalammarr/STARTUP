import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, User, ArrowLeft } from 'lucide-react';
import axiosClient from '../../api/axiosClient';

const STORAGE_URL = 'http://127.0.0.1:8000/storage/';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State untuk tombol daftar
  const [registering, setRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    fetchEventDetail();
  }, [id]);

  const fetchEventDetail = async () => {
    try {
      const res = await axiosClient.get(`/events/${id}`);
      setEvent(res.data);
      
      // Cek apakah user sudah terdaftar (Opsional, tergantung respon backend)
      // Nanti kita sempurnakan logika ini
    } catch (error) {
      console.error("Gagal ambil detail:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- FUNGSI BARU: DAFTAR EVENT ---
  const handleRegister = async () => {
    if (!window.confirm("Apakah kamu yakin ingin mendaftar ke event ini?")) return;

    setRegistering(true);
    try {
      // Kirim permintaan daftar ke Backend
      await axiosClient.post(`/events/${id}/registrations`);
      
      alert("BERHASIL! Kamu sudah terdaftar di event ini. 🎉");
      setIsRegistered(true);
      
      // Opsional: Arahkan ke halaman tiket saya
      navigate('/dashboard/tickets');

    } catch (error) {
      console.error(error);
      // Tangani jika user belum login (401) atau sudah terdaftar (422/409)
      if (error.response?.status === 401) {
        alert("Silakan login terlebih dahulu untuk mendaftar.");
        navigate('/login');
      } else {
        alert(error.response?.data?.message || "Gagal mendaftar event.");
      }
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <div className="text-center p-10">Memuat detail event...</div>;
  if (!event) return <div className="text-center p-10">Event tidak ditemukan.</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      
      {/* Header Gambar */}
      <div className="bg-gray-900 h-64 md:h-80 relative w-full">
         {event.poster && (
             <img 
               src={`${STORAGE_URL}${event.poster}`} 
               alt={event.title} 
               className="w-full h-full object-cover opacity-60"
             />
         )}
         <div className="absolute inset-0 flex items-center justify-center">
             <h1 className="text-3xl md:text-5xl font-bold text-white text-center px-4 drop-shadow-lg">
                 {event.title}
             </h1>
         </div>
         <button onClick={() => navigate(-1)} className="absolute top-6 left-6 bg-white/20 hover:bg-white/40 p-2 rounded-full text-white backdrop-blur-sm transition">
            <ArrowLeft />
         </button>
      </div>

      {/* Konten Utama */}
      <div className="max-w-4xl mx-auto -mt-20 relative z-10 px-4">
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
            <div className="p-8">
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-6 mb-6">
                    <div className="space-y-2 mb-4 md:mb-0">
                        <div className="flex items-center text-gray-600">
                            <Calendar className="w-5 h-5 mr-2 text-blue-600" />
                            <span className="font-medium">
                                {new Date(event.start_time).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}
                            </span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <MapPin className="w-5 h-5 mr-2 text-red-500" />
                            <span>{event.location}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <User className="w-5 h-5 mr-2 text-green-600" />
                            <span>Diselenggarakan oleh: <b>{event.organizer?.name}</b></span>
                        </div>
                    </div>

                    <div className="text-center md:text-right">
                        <div className="text-3xl font-bold text-blue-700 mb-2">
                            {event.is_free ? 'GRATIS' : `Rp ${event.htm?.toLocaleString('id-ID')}`}
                        </div>
                        
                        {/* TOMBOL YANG SUDAH DIBERI "NYAWA" */}
                        <button 
                            onClick={handleRegister}
                            disabled={registering || isRegistered}
                            className={`font-bold py-3 px-8 rounded-lg shadow-lg transition transform hover:scale-105 ${
                                isRegistered 
                                ? "bg-green-600 text-white cursor-default hover:scale-100"
                                : "bg-blue-600 hover:bg-blue-700 text-white"
                            }`}
                        >
                            {registering ? "Memproses..." : isRegistered ? "Sudah Terdaftar" : "Daftar Sekarang"}
                        </button>
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Tentang Event Ini</h3>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                        {event.description || "Tidak ada deskripsi tambahan."}
                    </p>
                </div>

            </div>
        </div>
      </div>

    </div>
  );
}