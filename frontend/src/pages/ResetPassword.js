import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Leaf, Lock, KeyRound } from 'lucide-react';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ResetPassword() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ token: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/reset-password`, {
        token: formData.token,
        new_password: formData.newPassword,
      });
      toast.success('Password reset successful!');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 space-y-8">
          <div className="text-center">
            <Leaf className="w-12 h-12 text-tomato-red mx-auto mb-4" />
            <h1 className="text-3xl font-heading font-bold text-foreground">Reset Password</h1>
            <p className="text-muted-foreground mt-2">Enter your reset token and new password</p>
          </div>

          <form data-testid="reset-password-form" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="token" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                Reset Token
              </Label>
              <div className="relative">
                <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="reset-password-token-input"
                  id="token"
                  type="text"
                  placeholder="Enter your reset token"
                  value={formData.token}
                  onChange={(e) => setFormData({ ...formData, token: e.target.value })}
                  className="h-14 pl-12 rounded-xl border-stone-200 bg-stone-50 focus:ring-2 focus:ring-sage-green/20 focus:border-sage-green transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="newPassword" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                New Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="reset-password-new-password-input"
                  id="newPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.newPassword}
                  onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                  className="h-14 pl-12 rounded-xl border-stone-200 bg-stone-50 focus:ring-2 focus:ring-sage-green/20 focus:border-sage-green transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="confirmPassword" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                Confirm New Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="reset-password-confirm-password-input"
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="h-14 pl-12 rounded-xl border-stone-200 bg-stone-50 focus:ring-2 focus:ring-sage-green/20 focus:border-sage-green transition-all"
                  required
                />
              </div>
            </div>

            <Button
              data-testid="reset-password-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-full bg-tomato-red hover:bg-tomato-red-dark text-white text-base font-medium transition-transform hover:-translate-y-1 active:translate-y-0"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </Button>
          </form>

          <div className="text-center">
            <Link data-testid="back-to-login-link" to="/login" className="text-sm text-tomato-red hover:underline font-medium">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
