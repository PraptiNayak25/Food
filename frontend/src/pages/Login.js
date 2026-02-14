import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Leaf, Mail, Lock } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <div className="hidden lg:block relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1670012015063-14a6f2102a50?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzNTl8MHwxfHNlYXJjaHwxfHxmYXJtZXIlMjBob2xkaW5nJTIwdmVnZXRhYmxlcyUyMHN1bmxpZ2h0fGVufDB8fHx8MTc3MTA3NTY5MXww&ixlib=rb-4.1.0&q=85"
          alt="Farmer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-sage-green/50 to-tomato-red/30" />
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-white text-center">
            <Leaf className="w-16 h-16 mx-auto mb-4" />
            <h2 className="text-4xl font-heading font-bold mb-4">Welcome Back</h2>
            <p className="text-lg">Continue your journey with Food Life</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-cream">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <Leaf className="w-12 h-12 text-tomato-red mx-auto mb-4 lg:hidden" />
            <h1 className="text-3xl font-heading font-bold text-foreground">Sign In</h1>
            <p className="text-muted-foreground mt-2">Access your tomato quality dashboard</p>
          </div>

          <form data-testid="login-form" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="login-email-input"
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="h-14 pl-12 rounded-xl border-stone-200 bg-stone-50 focus:ring-2 focus:ring-sage-green/20 focus:border-sage-green transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="login-password-input"
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="h-14 pl-12 rounded-xl border-stone-200 bg-stone-50 focus:ring-2 focus:ring-sage-green/20 focus:border-sage-green transition-all"
                  required
                />
              </div>
            </div>

            <div className="text-right">
              <Link data-testid="forgot-password-link" to="/forgot-password" className="text-sm text-tomato-red hover:underline font-medium">
                Forgot Password?
              </Link>
            </div>

            <Button
              data-testid="login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-full bg-tomato-red hover:bg-tomato-red-dark text-white text-base font-medium transition-transform hover:-translate-y-1 active:translate-y-0"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link data-testid="goto-signup-link" to="/signup" className="text-tomato-red hover:underline font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
