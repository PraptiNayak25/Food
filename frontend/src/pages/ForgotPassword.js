import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Leaf, Mail } from 'lucide-react';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/forgot-password`, { email });
      setResetToken(response.data.reset_token);
      toast.success('Password reset token generated! Copy the token below.');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send reset link');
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
            <h1 className="text-3xl font-heading font-bold text-foreground">Forgot Password</h1>
            <p className="text-muted-foreground mt-2">Enter your email to receive a reset token</p>
          </div>

          <form data-testid="forgot-password-form" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="forgot-password-email-input"
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-14 pl-12 rounded-xl border-stone-200 bg-stone-50 focus:ring-2 focus:ring-sage-green/20 focus:border-sage-green transition-all"
                  required
                />
              </div>
            </div>

            <Button
              data-testid="forgot-password-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-full bg-tomato-red hover:bg-tomato-red-dark text-white text-base font-medium transition-transform hover:-translate-y-1 active:translate-y-0"
            >
              {loading ? 'Sending...' : 'Send Reset Token'}
            </Button>
          </form>

          {resetToken && (
            <div data-testid="reset-token-display" className="p-4 bg-stone-50 rounded-xl border border-stone-200">
              <p className="text-sm font-medium text-stone-600 mb-2">Your Reset Token:</p>
              <p className="text-xs font-mono bg-white p-3 rounded border border-stone-200 break-all">{resetToken}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Copy this token and use it on the{' '}
                <Link to="/reset-password" className="text-tomato-red hover:underline">
                  reset password page
                </Link>
                .
              </p>
            </div>
          )}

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
