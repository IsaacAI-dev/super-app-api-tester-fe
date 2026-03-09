"use client";
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { httpService } from '@/services/http.service';
import Link from 'next/link';

export default function CancelAccountPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMsg, setErrorMsg] = useState('');

  const confirmCancellation = async () => {
    if (!token) return;
    setStatus('LOADING');
    try {
      // Because your backend relies on req.user.userId, we must pass the token in the header manually for this specific request
      await httpService.post('/auth/cancel-account', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStatus('SUCCESS');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Failed to cancel account');
      setStatus('ERROR');
    }
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <p className="text-red-500">Invalid link. No token provided.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6 rounded-xl bg-white p-8 shadow-md border border-gray-100 text-center">
        
        {status === 'IDLE' && (
          <>
            <h2 className="text-xl font-bold text-gray-900">Cancel Registration?</h2>
            <p className="text-sm text-gray-600">If you did not sign up for this account, click below to permanently ban the email and delete the associated data.</p>
            <Button variant="danger" className="w-full mt-4" onClick={confirmCancellation}>Yes, Cancel Account</Button>
          </>
        )}

        {status === 'LOADING' && <p className="text-gray-600 animate-pulse">Processing cancellation...</p>}

        {status === 'SUCCESS' && (
          <>
            <h2 className="text-xl font-bold text-green-600">Account Cancelled</h2>
            <p className="text-sm text-gray-600">The account associated with this email has been securely banned and removed.</p>
            <Link href="/login"><Button variant="secondary" className="mt-4">Go to Home</Button></Link>
          </>
        )}

        {status === 'ERROR' && (
          <>
            <h2 className="text-xl font-bold text-red-600">Cancellation Failed</h2>
            <p className="text-sm text-gray-600">{errorMsg}</p>
          </>
        )}
      </div>
    </div>
  );
}
