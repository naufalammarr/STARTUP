import React from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from 'react-hot-toast'; // Pastikan ini ada

import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";

// Import Halaman
import EventList from "./pages/public/EventList";
import EventDetail from "./pages/public/EventDetail";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/participant/Dashboard";
import MyTickets from "./pages/participant/MyTickets";
import CreateEvent from "./pages/organizer/CreateEvent";
import MyEvents from "./pages/organizer/MyEvents";
import EditEvent from "./pages/organizer/EditEvent";

function App() {
  return (
    <>
      {/* 1. KOMPONEN TOASTER (Supaya notifikasi muncul di atas aplikasi) */}
      <Toaster position="top-center" reverseOrder={false} />

      <Routes>
        {/* A. Halaman Publik (MainLayout) */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<EventList />} />
          <Route path="events/:id" element={<EventDetail />} />
        </Route>

        {/* B. Halaman Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* C. Halaman Dashboard (Perlu Login) */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="tickets" element={<MyTickets />} />
          
          {/* Fitur Organizer */}
          <Route path="create-event" element={<CreateEvent />} />
          <Route path="my-events" element={<MyEvents />} />
          <Route path="events/:id/edit" element={<EditEvent />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;