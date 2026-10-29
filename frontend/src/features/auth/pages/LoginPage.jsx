import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { Eye, EyeOff, Home, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('password'); // 'password' or 'otp'
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [phoneOrEmail, setPhoneOrEmail] = useState('9876543210');
  const [password, setPassword] = useState('admin123');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');

  const { login, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/select-branch', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (activeTab === 'otp') {
      if (!otpSent) {
        setOtpSent(true);
        return;
      }
      // Demo OTP verify
      if (otp === '1234' || otp === '123456') {
        const res = await login(phoneOrEmail, 'admin123');
        if (res.success) {
          navigate('/select-branch');
        } else {
          setError(res.message);
        }
      } else {
        setError('Invalid OTP code. Try entering 1234');
      }
      return;
    }

    const res = await login(phoneOrEmail, password);
    if (res.success) {
      navigate('/select-branch');
    } else {
      setError(res.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: '#FFFFFF',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif'
    }}>
      {/* Left Form Column */}
      <div style={{
        flex: '1 1 50%',
        maxWidth: '560px',
        margin: '0 auto',
        padding: '48px 40px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '100vh'
      }}>
        {/* Brand / Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            backgroundColor: '#2563EB',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Home size={20} strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1E293B', letterSpacing: '-0.02em' }}>
            PG Admin
          </span>
        </div>

        {/* Center Content Box */}
        <div style={{ maxWidth: '400px', width: '100%', margin: 'auto 0' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px'
            }}>
              <Home size={30} strokeWidth={2.2} />
            </div>
            <h1 style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em', margin: 0 }}>
              PG Admin
            </h1>
            <p style={{ fontSize: '0.875rem', color: '#64748B', marginTop: '6px' }}>
              Manage all your PG properties in one place
            </p>
          </div>

          {/* Segmented Tab Control */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid #E2E8F0',
            marginBottom: '28px',
            gap: '8px'
          }}>
            <button
              type="button"
              onClick={() => { setActiveTab('password'); setError(''); }}
              style={{
                flex: 1,
                padding: '10px 0',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === 'password' ? '2.5px solid #2563EB' : '2.5px solid transparent',
                fontWeight: activeTab === 'password' ? 700 : 500,
                color: activeTab === 'password' ? '#2563EB' : '#64748B',
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('otp'); setError(''); }}
              style={{
                flex: 1,
                padding: '10px 0',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === 'otp' ? '2.5px solid #2563EB' : '2.5px solid transparent',
                fontWeight: activeTab === 'otp' ? 700 : 500,
                color: activeTab === 'otp' ? '#2563EB' : '#64748B',
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Login with OTP
            </button>
          </div>

          {error && (
            <div style={{
              padding: '10px 14px',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FEE2E2',
              color: '#DC2626',
              borderRadius: '8px',
              fontSize: '0.8125rem',
              marginBottom: '18px'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Mobile Number */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Mobile Number
              </label>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{
                  padding: '10px 14px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #CBD5E1',
                  borderRight: 'none',
                  borderTopLeftRadius: '8px',
                  borderBottomLeftRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#475569'
                }}>
                  +91
                </div>
                <input
                  type="text"
                  required
                  placeholder="Enter mobile number"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    border: '1px solid #CBD5E1',
                    borderTopRightRadius: '8px',
                    borderBottomRightRadius: '8px',
                    fontSize: '0.875rem',
                    outline: 'none',
                    color: '#0F172A',
                    transition: 'border-color 0.15s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563EB'}
                  onBlur={(e) => e.target.style.borderColor = '#CBD5E1'}
                />
              </div>
            </div>

            {/* Password or OTP */}
            {activeTab === 'password' ? (
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  Password
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 42px 10px 14px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none',
                      color: '#0F172A',
                      transition: 'border-color 0.15s'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#2563EB'}
                    onBlur={(e) => e.target.style.borderColor = '#CBD5E1'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#94A3B8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '4px'
                    }}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  {otpSent ? 'One-Time Password (OTP)' : 'Verification'}
                </label>
                {otpSent ? (
                  <input
                    type="text"
                    required
                    placeholder="Enter 4-digit OTP (try 1234)"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      border: '1px solid #CBD5E1',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      outline: 'none',
                      color: '#0F172A'
                    }}
                  />
                ) : (
                  <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: 0 }}>
                    Click button below to send verification OTP to your registered phone number.
                  </p>
                )}
              </div>
            )}

            {/* Remember Me & Forgot Password */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: '#2563EB', cursor: 'pointer', width: '16px', height: '16px' }}
                />
                Remember me
              </label>
              <a
                href="#forgot"
                onClick={(e) => { e.preventDefault(); alert('Please contact system administrator to reset your password.'); }}
                style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 500 }}
              >
                Forgot password?
              </a>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.9375rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background-color 0.15s, transform 0.05s',
                boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2), 0 2px 4px -2px rgba(37, 99, 235, 0.2)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
            >
              {loading ? 'Logging in...' : (activeTab === 'otp' && !otpSent ? 'Send OTP' : 'Login')}
            </button>
          </form>

          {/* Quick Demo Credential Autofill pill */}
          <div style={{
            marginTop: '20px',
            textAlign: 'center',
            fontSize: '0.75rem',
            color: '#94A3B8'
          }}>
            Demo credentials: <span style={{ fontWeight: 600, color: '#475569' }}>9876543210</span> / <span style={{ fontWeight: 600, color: '#475569' }}>admin123</span>
          </div>
        </div>

        {/* Footer */}
        <div style={{ fontSize: '0.75rem', color: '#94A3B8', textAlign: 'center' }}>
          © 2024 PG Admin. All rights reserved.
        </div>
      </div>

      {/* Right Hero Column with Image */}
      <div style={{
        flex: '1 1 50%',
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'flex-start',
        padding: '64px',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)'
      }}>
        {/* Background Image */}
        <img
          src="/images/login_hero.jpg"
          alt="Cozy Modern PG Bedroom"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.92
          }}
        />

        {/* Subtle Dark Gradient Overlay for text readability */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.35) 50%, rgba(15, 23, 42, 0.1) 100%)'
        }} />

        {/* Hero Overlay Headline */}
        <div style={{ position: 'relative', zIndex: 10, maxWidth: '420px' }}>
          <h2 style={{
            fontSize: '2.5rem',
            fontWeight: 800,
            color: '#FFFFFF',
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            margin: 0
          }}>
            Simple.<br />Powerful.<br />PG Management.
          </h2>
          <p style={{
            fontSize: '1rem',
            color: 'rgba(255, 255, 255, 0.85)',
            marginTop: '14px',
            lineHeight: 1.5
          }}>
            Streamline occupancy, automated billing, complaint resolutions, and resident onboarding in one delightful portal.
          </p>
        </div>
      </div>
    </div>
  );
}
