"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { httpService } from '@/services/http.service';
import { ResponseMsgType } from "@/shared/types";

type Step = 'REQUEST_OTP' | 'VERIFY_OTP' | 'RESET_PASSWORD';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('REQUEST_OTP');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Form States
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetToken, setResetToken] = useState('');

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      const res = await httpService.post<ResponseMsgType>('/auth/forgot-password', { email });
      setMessage(res.data.message);
      setStep('VERIFY_OTP');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to request OTP');
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      const res = await httpService.post<{ resetToken: string }>('/auth/verify-otp', { email, otp });
      setResetToken(res.data.resetToken);
      setStep('RESET_PASSWORD');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      await httpService.post('/auth/reset-password', { resetToken, newPassword });
      alert("Password reset successfully. Please login.");
      router.push('/login');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to reset password');
    } finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6 rounded-xl bg-white p-8 shadow-md border border-gray-100">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Password Reset</h2>
        </div>
        
        {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-md">{error}</div>}
        {message && <div className="p-3 bg-green-50 text-green-700 text-sm rounded-md">{message}</div>}

        {step === 'REQUEST_OTP' && (
          <form className="space-y-4" onSubmit={handleRequestOTP}>
            <Input label="Enter your email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button type="submit" className="w-full" isLoading={loading}>Send OTP</Button>
          </form>
        )}

        {step === 'VERIFY_OTP' && (
          <form className="space-y-4" onSubmit={handleVerifyOTP}>
            <p className="text-sm text-gray-600">Enter the OTP sent to {email}</p>
            <Input label="6-Digit OTP" required value={otp} onChange={(e) => setOtp(e.target.value)} />
            <Button type="submit" className="w-full" isLoading={loading}>Verify OTP</Button>
          </form>
        )}

        {step === 'RESET_PASSWORD' && (
          <form className="space-y-4" onSubmit={handleResetPassword}>
            <Input label="New Password" type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <Button type="submit" className="w-full" isLoading={loading}>Save New Password</Button>
          </form>
        )}
      </div>
    </div>
  );
}
