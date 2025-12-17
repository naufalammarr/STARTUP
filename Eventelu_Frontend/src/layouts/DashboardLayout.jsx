import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
// TAMBAHAN: Import ikon List
import { LayoutDashboard, Ticket, LogOut, UserCircle, PlusCircle, List } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout() {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menus = [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'Tiket Saya', path: '/dashboard/tickets', icon: <Ticket size={20} /> },
        
        // --- BAGIAN ORGANIZER ---
        { name: 'Buat Event', path: '/dashboard/create-event', icon: <PlusCircle size={20} /> },
        // MENU BARU: Kelola Event
        { name: 'Kelola Event', path: '/dashboard/my-events', icon: <List size={20} /> }, 
    ];

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar Kiri */}
            <aside className="w-64 bg-white border-r border-gray-100 hidden md:flex flex-col">
                <div className="p-6">
                    <Link to="/" className="text-2xl font-extrabold text-indigo-600 tracking-tight">
                        EvenTelu.
                    </Link>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    {menus.map((menu) => (
                        <Link
                            key={menu.path}
                            to={menu.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                                location.pathname === menu.path
                                    ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                        >
                            {menu.icon}
                            {menu.name}
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center gap-3 px-4 py-3 mb-2">
                        <UserCircle size={32} className="text-gray-400" />
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-gray-900 truncate">{user?.name || 'User'}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email || 'user@campus.ac.id'}</p>
                        </div>
                    </div>
                    <button 
                        onClick={handleLogout} 
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                        <LogOut size={18} />
                        Keluar
                    </button>
                </div>
            </aside>

            {/* Konten Utama (Kanan) */}
            <main className="flex-1 overflow-y-auto">
                <div className="p-8">
                    <Outlet /> {/* Halaman Dashboard akan muncul di sini */}
                </div>
            </main>
        </div>
    );
}