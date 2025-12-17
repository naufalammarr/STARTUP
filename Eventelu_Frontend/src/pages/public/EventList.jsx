import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // <--- 1. TAMBAHAN PENTING
import axiosClient from '../../api/axiosClient';

// Pastikan URL ini sesuai dengan port backend Laravel kamu
const STORAGE_URL = 'http://127.0.0.1:8000/storage/';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate(); // <--- 2. INISIALISASI NAVIGASI

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axiosClient.get('/events');
      setEvents(response.data);
    } catch (error) {
      console.error("Gagal mengambil event:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen py-10 px-4">
      <div className="max-w-6xl mx-auto">
        
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Jelajahi Event Seru</h1>
          <p className="text-lg text-gray-600">Temukan dan ikuti berbagai kegiatan menarik di kampusmu</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.length > 0 ? (
            events.map((event) => (
              <div key={event.id} className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
                
                {/* Poster Image */}
                <div className="h-48 bg-gray-200 relative overflow-hidden">
                   {event.poster ? (
                      <img 
                        src={`${STORAGE_URL}${event.poster}`} 
                        alt={event.title} 
                        className="w-full h-full object-cover"
                      />
                   ) : (
                      <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-300">
                        <Calendar size={48} />
                      </div>
                   )}
                   
                   <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-blue-700 shadow-sm">
                      {event.is_free ? 'Gratis' : `Rp ${parseInt(event.htm).toLocaleString('id-ID')}`}
                   </div>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{event.title}</h3>
                  
                  <div className="space-y-3 mb-6 flex-1">
                    <div className="flex items-center text-gray-500 text-sm">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>{event.schedule}</span>
                    </div>
                    <div className="flex items-center text-gray-500 text-sm">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span className="truncate">{event.location || 'Lokasi Online / Belum ditentukan'}</span>
                    </div>
                  </div>

                  {/* 3. TOMBOL SEKARANG BISA DIKLIK */}
                  <button 
                    onClick={() => navigate(`/events/${event.id}`)} 
                    className="w-full mt-auto bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Lihat Detail <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-gray-500">
              Belum ada event yang tersedia saat ini.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}