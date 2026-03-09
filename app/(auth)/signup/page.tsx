"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { httpService } from '@/services/http.service';

type UsernameStatus = 'IDLE' | 'CHECKING' | 'AVAILABLE' | 'UNAVAILABLE';

export default function SignUpPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Username Validation State
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('IDLE');
  const [usernameMessage, setUsernameMessage] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    username: '',
    firstName: '',
    lastName: '',
    password: '',
    gender: '', 
    dob: '', 
  });

  // Debounced Username Checker
  useEffect(() => {
    const username = formData.username;
    
    // Zod schema requires min 3 characters
    if (!username || username.length < 3) {
      setUsernameStatus('IDLE');
      setUsernameMessage('');
      return;
    }

    setUsernameStatus('CHECKING');
    setUsernameMessage('Checking availability...');

    // Wait 500ms after the user stops typing before calling the API
    const debounceTimer = setTimeout(async () => {
      try {
        const res = await httpService.get<{available: boolean, message?: string}>(`/auth/check-username?username=${username}`);
        
        if (res.data.available) {
          setUsernameStatus('AVAILABLE');
          setUsernameMessage('Username is available!');
        } else {
          setUsernameStatus('UNAVAILABLE');
          setUsernameMessage(res.data.message || 'Username taken');
        }
      } catch (err: any) {
        setUsernameStatus('UNAVAILABLE');
        setUsernameMessage(err.response?.data?.error || 'Validation failed');
      }
    }, 500);

    // Cleanup function cancels the previous timer if the user types again within 500ms
    return () => clearTimeout(debounceTimer);
  }, [formData.username]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameStatus === 'UNAVAILABLE' || usernameStatus === 'CHECKING') return;

    setLoading(true);
    setError('');

    try {
      const payload = { ...formData, dob: new Date(formData.dob).toISOString() };
      const res = await httpService.post<{ token: string, user: any }>('/auth/signup', payload);
      localStorage.setItem('token', res.data.token);
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 py-12">
      <div className="w-full max-w-xl space-y-6 rounded-xl bg-white p-8 shadow-md border border-gray-100">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Create Test Account</h2>
        </div>

        {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}

        <form className="space-y-4" onSubmit={handleSignUp}>
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" required value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} />
            <Input label="Last Name" required value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} />
          </div>
          
          <Input label="Email Address" type="email" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          
          {/* Username Input with Validation Feedback */}
          <div>
            <Input 
              label="Username" 
              required 
              value={formData.username} 
              onChange={(e) => setFormData({...formData, username: e.target.value})} 
              className={usernameStatus === 'UNAVAILABLE' ? 'border-red-500 focus:ring-red-500' : usernameStatus === 'AVAILABLE' ? 'border-green-500 focus:ring-green-500' : ''}
            />
            {usernameMessage && (
              <span className={`text-xs mt-1 block ${
                usernameStatus === 'AVAILABLE' ? 'text-green-600' : 
                usernameStatus === 'UNAVAILABLE' ? 'text-red-500' : 'text-gray-500'
              }`}>
                {usernameMessage}
              </span>
            )}
          </div>

          <Input label="Password" type="password" required value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
          
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-sm font-medium text-gray-700">Gender</label>
              <select 
                className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.gender}
                onChange={(e) => setFormData({...formData, gender: e.target.value})}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHERS">Others</option>
              </select>
            </div>
            <Input label="Date of Birth" type="date" required value={formData.dob} onChange={(e) => setFormData({...formData, dob: e.target.value})} />
          </div>

          <Button 
            type="submit" 
            className="w-full mt-4" 
            isLoading={loading}
            disabled={usernameStatus === 'CHECKING' || usernameStatus === 'UNAVAILABLE'}
          >
            Register
          </Button>
        </form>

        <div className="text-center text-sm">
          Already have an account? <Link href="/login" className="text-blue-600 hover:underline">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
