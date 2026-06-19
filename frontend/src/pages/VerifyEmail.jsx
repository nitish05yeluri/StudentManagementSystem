import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { Mail, RefreshCw, LogOut, CheckCircle2, AlertCircle } from 'lucide-react';

export default function VerifyEmail() {
  const { currentUser, sendVerification, logout } = useAuth();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // If not logged in, redirect to login
    if (!currentUser) {
      navigate('/login');
    }
    // If already verified, redirect to dashboard
    else if (currentUser.emailVerified) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  async function checkVerification() {
    try {
      setError('');
      setChecking(true);
      if (auth.currentUser) {
        await auth.currentUser.reload();
        if (auth.currentUser.emailVerified) {
          setMessage('Email verified successfully! Redirecting...');
          setTimeout(() => {
            navigate('/');
          }, 1500);
        } else {
          setError('Email is not verified yet. Please click the link in your inbox.');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to refresh user state.');
    } finally {
      setChecking(false);
    }
  }

  async function handleResend() {
    try {
      setError('');
      setMessage('');
      setResending(true);
      await sendVerification();
      setMessage('Verification email sent! Check your inbox.');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to send verification email.');
    } finally {
      setResending(false);
    }
  }

  async function handleSignOut() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="auth-container">
      <div className="auth-card glass-panel">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <div className="sidebar-brand-icon" style={{ width: '60px', height: '60px', borderRadius: '15px' }}>
            <Mail size={32} color="#ffffff" />
          </div>
        </div>

        <div className="auth-header">
          <h1>Verify Your Email</h1>
          <p>We've sent a verification link to your email address:</p>
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            padding: '10px',
            borderRadius: '8px',
            fontSize: '0.95rem',
            fontWeight: '600',
            wordBreak: 'break-all',
            color: 'var(--primary)',
            marginBottom: '20px'
          }}>
            {currentUser?.email}
          </div>
          <p>Please click that link to activate your administrator dashboard.</p>
        </div>

        {message && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <button 
            className="btn btn-primary" 
            onClick={checkVerification}
            disabled={checking}
          >
            <RefreshCw size={16} className={checking ? 'animate-spin' : ''} />
            <span>{checking ? 'Checking...' : 'I have verified my email'}</span>
          </button>

          <button 
            className="btn btn-secondary" 
            onClick={handleResend}
            disabled={resending}
          >
            <span>{resending ? 'Sending...' : 'Resend Verification Email'}</span>
          </button>

          <button 
            className="btn btn-secondary" 
            onClick={handleSignOut}
            style={{ borderColor: 'rgba(244, 63, 94, 0.2)', color: '#fda4af' }}
          >
            <LogOut size={16} />
            <span>Use different account / Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
