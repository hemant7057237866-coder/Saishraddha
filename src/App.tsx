/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import RentalManagement from './components/RentalManagement';
import SiteExpenseManagement from './components/SiteExpenseManagement';
import Reports from './components/Reports';
import PinLock from './components/PinLock';
import { RentalRecord, SiteExpenseRecord } from './types';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('is_auth') === 'true';
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [rentals, setRentals] = useState<RentalRecord[]>([]);
  const [expenses, setExpenses] = useState<SiteExpenseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();

      // Initialize Socket.io
      const socket = io();
      
      socket.on('connect', () => {
        console.log('Connected to real-time server');
      });

      socket.on('data_update', (data) => {
        console.log('Real-time update received:', data);
        refreshData();
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [isAuthenticated]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    sessionStorage.setItem('is_auth', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('is_auth');
  };

  const fetchData = async () => {
    setIsLoading(true);
    await refreshData();
    setIsLoading(false);
  };

  const refreshData = async () => {
    try {
      const [rentalsRes, expensesRes] = await Promise.all([
        fetch('/api/rentals'),
        fetch('/api/site-expenses')
      ]);
      const rentalsData = await rentalsRes.json();
      const expensesData = await expensesRes.json();
      setRentals(rentalsData);
      setExpenses(expensesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  // Rental Handlers
  const handleAddRental = async (data: any) => {
    try {
      const res = await fetch('/api/rentals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      // No need to call fetchData() here as socket will trigger refreshData()
    } catch (error) {
      console.error('Error adding rental:', error);
    }
  };

  const handleUpdateRental = async (id: number, data: any) => {
    try {
      const res = await fetch(`/api/rentals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Error updating rental:', error);
    }
  };

  const handleDeleteRental = async (id: number) => {
    try {
      const res = await fetch(`/api/rentals/${id}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Error deleting rental:', error);
    }
  };

  // Expense Handlers
  const handleAddExpense = async (data: any) => {
    try {
      const res = await fetch('/api/site-expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  };

  const handleUpdateExpense = async (id: number, data: any) => {
    try {
      const res = await fetch(`/api/site-expenses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      console.error('Error updating expense:', error);
    }
  };

  const handleDeleteExpense = async (id: number) => {
    try {
      const res = await fetch(`/api/site-expenses/${id}`, { method: 'DELETE' });
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  };

  if (!isAuthenticated) {
    return <PinLock onSuccess={handleLoginSuccess} />;
  }

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-50">
        <div className="w-16 h-16 border-4 border-brand border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium animate-pulse">Loading Mission Control...</p>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout}>
      {activeTab === 'dashboard' && <Dashboard rentals={rentals} expenses={expenses} />}
      {activeTab === 'rentals' && (
        <RentalManagement 
          rentals={rentals} 
          onAdd={handleAddRental} 
          onUpdate={handleUpdateRental} 
          onDelete={handleDeleteRental} 
        />
      )}
      {activeTab === 'expenses' && (
        <SiteExpenseManagement 
          expenses={expenses} 
          onAdd={handleAddExpense} 
          onUpdate={handleUpdateExpense} 
          onDelete={handleDeleteExpense} 
        />
      )}
      {activeTab === 'reports' && <Reports rentals={rentals} expenses={expenses} />}
    </Layout>
  );
}
