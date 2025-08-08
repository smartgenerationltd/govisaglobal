import React from 'react';
import { useAuth } from './contexts/AuthContext';
import LoginPage from './components/LoginPage';
import MainLayout from './components/MainLayout';

export default function App() {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? <MainLayout /> : <LoginPage />;
}
