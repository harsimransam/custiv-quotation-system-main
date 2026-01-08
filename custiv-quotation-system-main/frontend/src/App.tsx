import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import QuotationList from '@/pages/QuotationList';
import CreateQuotation from '@/pages/CreateQuotation';
import QuotationDetail from '@/pages/QuotationDetail';
import EditQuotation from '@/pages/EditQuotation';
import Dashboard from '@/pages/Dashboard';
import { Toaster } from '@/components/common/Toaster';
import { DeleteDialog } from '@/components/common/DeleteDialog';
import { quotationService } from '@/services/quotationService';
import { useUIStore } from '@/store/uiStore';
import Analytics from './pages/Analytics';

function App() {
  const { addToast } = useUIStore();

  // Test backend connection on app start
  useEffect(() => {
    const testConnection = async () => {
      try {
        console.log('🔄 Testing backend connection...');
        const isConnected = await quotationService.testConnection();
        if (isConnected) {
          console.log('✅ Backend connected successfully');
          addToast({
            title: 'Connected',
            description: 'Backend connection established',
            type: 'success',
            duration: 3000
          });
        } else {
          throw new Error('Connection failed');
        }
      } catch (error) {
        console.error('❌ Backend connection failed:', error);
        addToast({
          title: 'Connection Error',
          description: 'Cannot connect to backend. Please ensure your backend is running on port 3000.',
          type: 'error',
          duration: 8000
        });
      }
    };

    testConnection();
  }, [addToast]);

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="quotations" element={<QuotationList />} />
            <Route path="quotations/new" element={<CreateQuotation />} />
            <Route path="quotations/:id" element={<QuotationDetail />} />
            <Route path="quotations/:id/edit" element={<EditQuotation />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="*" element={<div className="p-6">404 - Page Not Found</div>} />
          </Route>
        </Routes>
        
        {/* Global Components */}
        <Toaster />
        <DeleteDialog />
      </div>
    </Router>
  );
}

export default App;