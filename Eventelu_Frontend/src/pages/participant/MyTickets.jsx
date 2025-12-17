import React, { useEffect, useState } from 'react';
import { 
  Calendar, MapPin, Clock, Download, QrCode, Search, 
  Ticket as TicketIcon, Loader2 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

// Sesuaikan URL backend kamu
const STORAGE_URL = 'http://127.0.0.1:8000/storage/';

export default function MyTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyTickets();
  }, []);

  const fetchMyTickets = async () => {
    try {
      const response = await axiosClient.get('/my-tickets');
      setTickets(response.data);
    } catch (error) {
      console.error("Gagal ambil tiket:", error);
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
    <div className="w-full space-y-6"> 
      
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row justify-between items-end sm:items-center gap-4 border-b border-gray-100 pb-6">
        <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <TicketIcon className="text-indigo-600" /> Tiket Saya
            </h1>
            <p className="text-gray-500 mt-1">Daftar semua e-ticket event yang telah kamu amankan.</p>
        </div>
        <Link to="/" className="text-sm font-bold text-indigo-600 hover:text-indigo-800 flex items-center bg-indigo-50 px-4 py-2.5 rounded-xl hover:bg-indigo-100 transition shadow-sm">
            <Search size={16} className="mr-2" /> Cari Event Lain
        </Link>
      </div>

      {/* List Tiket - GRID LAYOUT */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {tickets.length > 0 ? (
          tickets.map((ticket) => (
            <div key={ticket.id} className="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden flex flex-col md:flex-row hover:shadow-lg transition duration-300 group h-full">
              
              <div className="flex-1 flex flex-col sm:flex-row">
                 {/* Gambar Poster */}
                 <div className="sm:w-48 h-48 sm:h-auto bg-gray-100 relative flex-shrink-0">
                    {ticket.event?.poster ? (
                        <img 
                          src={`${STORAGE_URL}${ticket.event.poster}`} 
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                          alt="Poster"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                             <TicketIcon size={32} />
                        </div>
                    )}
                    <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 bg-white/90 backdrop-blur text-green-700 text-[10px] font-bold rounded-lg shadow-sm flex items-center gap-1.5 uppercase tracking-wide border border-green-100">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                            Aktif
                        </span>
                    </div>
                 </div>

                 {/* Detail Content */}
                 <div className="p-5 flex flex-col justify-center flex-1 min-w-0">
                    <div className="mb-4">
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 transition truncate" title={ticket.event?.title}>
                            {ticket.event?.title || 'Event Tidak Ditemukan'}
                        </h3>
                        <p className="text-xs text-gray-400 font-mono mt-0.5">ID: #{ticket.id.toString().padStart(6, '0')}</p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center text-gray-600 text-sm">
                            <Calendar size={14} className="mr-2 text-indigo-500 flex-shrink-0" />
                            <span className="truncate">
                                {ticket.event?.start_time ? new Date(ticket.event.start_time).toLocaleDateString('id-ID', { dateStyle: 'long' }) : '-'}
                            </span>
                        </div>
                        <div className="flex items-center text-gray-600 text-sm">
                            <Clock size={14} className="mr-2 text-orange-500 flex-shrink-0" />
                            <span className="truncate">
                                {ticket.event?.start_time ? new Date(ticket.event.start_time).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB' : '-'}
                            </span>
                        </div>
                        <div className="flex items-center text-gray-600 text-sm">
                            <MapPin size={14} className="mr-2 text-red-500 flex-shrink-0" />
                            <span className="truncate block max-w-[200px]">{ticket.event?.location || 'Online'}</span>
                        </div>
                    </div>
                 </div>
              </div>

              {/* DIVIDER SOBEKAN */}
              <div className="relative hidden md:flex flex-col items-center justify-center w-6 bg-gray-50 border-l border-r border-dashed border-gray-200">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-gray-50 rounded-full border-b border-gray-200"></div>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-gray-50 rounded-full border-t border-gray-200"></div>
              </div>

              {/* BAGIAN KANAN: QR & Button */}
              <div className="bg-gray-50 p-5 flex flex-col items-center justify-center w-full md:w-48 border-t md:border-t-0 md:border-l border-gray-100 flex-shrink-0">
                  <div className="bg-white p-2 rounded-xl border border-gray-200 shadow-sm mb-3">
                      <QrCode size={64} className="text-gray-900" />
                  </div>
                  
                  <button 
                    onClick={() => alert("Fitur download PDF akan hadir segera!")}
                    className="w-full bg-white border border-indigo-200 text-indigo-600 font-bold py-2 px-3 rounded-lg hover:bg-indigo-600 hover:text-white transition flex items-center justify-center gap-2 text-xs shadow-sm"
                  >
                      <Download size={14} /> Unduh
                  </button>
              </div>

            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
             <div className="bg-indigo-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <TicketIcon size={32} className="text-indigo-500" />
             </div>
             <h3 className="text-lg font-bold text-gray-800 mb-1">Belum ada tiket</h3>
             <p className="text-gray-500 text-sm mb-6">Yuk cari event seru dan daftar sekarang!</p>
             <Link to="/" className="inline-flex items-center bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition shadow hover:shadow-lg">
                <Search size={16} className="mr-2" /> Jelajahi Event
             </Link>
          </div>
        )}
      </div>
    </div>
  );
}