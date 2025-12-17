import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/fragments/Navbar';

export default function MainLayout() {
    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <Navbar />
            <main>
                {/* Outlet adalah tempat konten halaman (seperti EventList) dirender */}
                <Outlet />
            </main>
        </div>
    );
}