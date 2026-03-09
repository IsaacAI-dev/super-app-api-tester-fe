"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { httpService } from '@/services/http.service';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ emailOrUsername: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await httpService.post<{ token: string, user: any }>('/auth/login', formData);
      // Store token securely
      localStorage.setItem('token', res.data.token);
      router.push('/'); // Redirect to dashboard
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6 rounded-xl bg-white p-8 shadow-md border border-gray-100">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Sign in to API Tester</h2>
        </div>
        
        {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}

        <form className="space-y-4" onSubmit={handleLogin}>
          <Input 
            label="Email or Username" 
            value={formData.emailOrUsername}
            onChange={(e) => setFormData({...formData, emailOrUsername: e.target.value})}
            required 
          />
          <Input 
            label="Password" 
            type="password" 
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required 
          />
          <Button type="submit" className="w-full" isLoading={loading}>Sign in</Button>
        </form>

        <div className="flex justify-between text-sm">
          <Link href="/forgot-password" className="text-blue-600 hover:underline">Forgot password?</Link>
          <Link href="/signup" className="text-blue-600 hover:underline">Create account</Link>
        </div>
      </div>
    </div>
  );
}
