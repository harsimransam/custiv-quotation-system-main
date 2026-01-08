import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { quotationService } from '@/services/quotationService';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

export function ConnectionTest() {
  const [isTesting, setIsTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string>('');

  const testConnection = async () => {
    setIsTesting(true);
    setError('');
    
    try {
      console.log('Testing backend connection...');
      const isConnected = await quotationService.testConnection();
      
      if (isConnected) {
        console.log('Connection successful');
        setConnectionStatus('success');
      } else {
        throw new Error('Connection failed');
      }
    } catch (error: any) {
      console.error('Connection failed:', error);
      setConnectionStatus('error');
      setError(error.message || 'Failed to connect to backend');
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Backend Connection Test
          {connectionStatus === 'success' && <CheckCircle className="w-5 h-5 text-green-600" />}
          {connectionStatus === 'error' && <XCircle className="w-5 h-5 text-red-600" />}
          {isTesting && <Loader className="w-5 h-5 animate-spin" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm">
          <p>Backend URL: <code className="bg-gray-100 px-2 py-1 rounded">{import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}</code></p>
          <p>Frontend URL: <code className="bg-gray-100 px-2 py-1 rounded">{window.location.origin}</code></p>
        </div>
        
        {error && (
          <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
            {error}
          </div>
        )}
        
        {connectionStatus === 'success' && (
          <div className="text-sm text-green-600 bg-green-50 p-3 rounded">
            Backend connection successful! You can now use all features.
          </div>
        )}
        
        <Button 
          onClick={testConnection} 
          disabled={isTesting}
          className="w-full"
        >
          {isTesting ? 'Testing...' : 'Test Connection'}
        </Button>
      </CardContent>
    </Card>
  );
}