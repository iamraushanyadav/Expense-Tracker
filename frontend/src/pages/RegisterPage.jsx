import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import Logo from '../components/common/Logo';
import { HiOutlineUser, HiOutlineEnvelope, HiOutlineLockClosed } from 'react-icons/hi2';

export const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const { register, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.email.trim()) errs.email = 'Email address is required';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const res = await register(form.name, form.email, form.password, form.confirmPassword);
    if (res.success) {
      showToast('Registration successful! Welcome to SpendFlow.', 'success');
      navigate('/dashboard');
    } else {
      showToast(res.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F19] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-500/15 blur-[120px] rounded-full pointer-events-none" />
      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <Logo size="lg" to="/" className="justify-center" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white font-heading mt-4">Create an Account</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Start managing and growing your money today</p>
        </div>
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 dark:border-slate-800">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full Name" placeholder="Alex Johnson" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} icon={<HiOutlineUser className="w-4 h-4" />} error={errors.name} required />
            <Input label="Email Address" type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} icon={<HiOutlineEnvelope className="w-4 h-4" />} error={errors.email} required />
            <Input label="Password" type="password" placeholder="At least 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} icon={<HiOutlineLockClosed className="w-4 h-4" />} error={errors.password} required />
            <Input label="Confirm Password" type="password" placeholder="Confirm your password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} icon={<HiOutlineLockClosed className="w-4 h-4" />} error={errors.confirmPassword} required />
            <div className="pt-2">
              <Button type="submit" variant="primary" size="lg" className="w-full font-bold" isLoading={loading}>Create Free Account</Button>
            </div>
          </form>
          <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account? <Link to="/login" className="font-bold text-brand-600 dark:text-brand-400 hover:underline">Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
