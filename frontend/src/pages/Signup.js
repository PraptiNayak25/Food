import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { Leaf, Mail, Lock, User } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await signup(formData.name, formData.email, formData.password);
      toast.success('Signup successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      <div className="hidden lg:block relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1661854201842-36889e5c4220?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAxODF8MHwxfHNlYXJjaHw0fHxyaXBlJTIwcmVkJTIwdG9tYXRvJTIwY2xvc2UlMjB1cHxlbnwwfHx8fDE3NzEwNzU2OTF8MA&ixlib=rb-4.1.0&q=85"
          alt="Fresh Tomatoes"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-tomato-red/50 to-sage-green/30" />
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="text-white text-center">
            <Leaf className="w-16 h-16 mx-auto mb-4" />
            <h2 className="text-4xl font-heading font-bold mb-4">Food Life</h2>
            <p className="text-lg">Join us in revolutionizing agricultural quality control</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12 bg-cream">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <Leaf className="w-12 h-12 text-tomato-red mx-auto mb-4 lg:hidden" />
            <h1 className="text-3xl font-heading font-bold text-foreground">Create Account</h1>
            <p className="text-muted-foreground mt-2">Sign up to start analyzing tomato quality</p>
          </div>

          <form data-testid="signup-form" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="name" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                Full Name
              </Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="signup-name-input"
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="h-14 pl-12 rounded-xl border-stone-200 bg-stone-50 focus:ring-2 focus:ring-sage-green/20 focus:border-sage-green transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="signup-email-input"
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
                  data-testid="signup-password-input"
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

            <div>
              <Label htmlFor="confirmPassword" className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-2 block">
                Confirm Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  data-testid="signup-confirm-password-input"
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
              data-testid="signup-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-full bg-tomato-red hover:bg-tomato-red-dark text-white text-base font-medium transition-transform hover:-translate-y-1 active:translate-y-0"
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </Button>
          </form>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link data-testid="goto-login-link" to="/login" className="text-tomato-red hover:underline font-medium">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
