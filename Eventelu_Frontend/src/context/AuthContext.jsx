import React, { createContext, useContext, useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('ACCESS_TOKEN'));

    // FUNGSI LOGIN (DATA ASLI)
    const login = async (email, password) => {
        try {
            // Tembak API Login Laravel
            const response = await axiosClient.post('/login', { email, password });
            
            // Simpan Token & User dari Database
            setUser(response.data.user);
            setToken(response.data.token);
            localStorage.setItem('ACCESS_TOKEN', response.data.token);
        } catch (error) {
            throw error; // Lempar error ke halaman Login agar muncul pesan merah
        }
    };

    // FUNGSI REGISTER (DATA ASLI)
    const register = async (name, email, password, password_confirmation) => {
        try {
            const response = await axiosClient.post('/register', {
                name,
                email,
                password,
                password_confirmation
            });
            // Auto login setelah register (opsional)
            setUser(response.data.user);
            setToken(response.data.token);
            localStorage.setItem('ACCESS_TOKEN', response.data.token);
        } catch (error) {
            throw error;
        }
    };

    const logout = async () => {
        try {
            await axiosClient.post('/logout');
        } catch (e) {
            console.error(e);
        }
        setUser(null);
        setToken(null);
        localStorage.removeItem('ACCESS_TOKEN');
    };

    // Cek User saat Refresh Halaman
    useEffect(() => {
        if (token && !user) {
            axiosClient.get('/user')
                .then(({ data }) => {
                    setUser(data);
                })
                .catch(() => {
                    setToken(null);
                    localStorage.removeItem('ACCESS_TOKEN');
                });
        }
    }, [token, user]);

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);