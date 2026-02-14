import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Leaf, ScanLine, Activity, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="min-h-screen gradient-bg">
      <nav className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Leaf className="w-8 h-8 text-sage-green" />
          <span className="text-2xl font-heading font-bold text-foreground">Food Life</span>
        </div>
        <div className="flex gap-4">
          {user ? (
            <Button
              data-testid="dashboard-btn"
              onClick={() => navigate('/dashboard')}
              className="rounded-full px-8 py-6 bg-tomato-red hover:bg-tomato-red-dark text-white font-medium transition-transform hover:-translate-y-1"
            >
              Dashboard
            </Button>
          ) : (
            <>
              <Button
                data-testid="login-nav-btn"
                onClick={() => navigate('/login')}
                variant="outline"
                className="rounded-full px-8 py-6 border-2 border-foreground hover:bg-foreground hover:text-white transition-colors"
              >
                Login
              </Button>
              <Button
                data-testid="signup-nav-btn"
                onClick={() => navigate('/signup')}
                className="rounded-full px-8 py-6 bg-tomato-red hover:bg-tomato-red-dark text-white font-medium transition-transform hover:-translate-y-1"
              >
                Sign Up
              </Button>
            </>
          )}
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-foreground tracking-tight leading-tight">
              AI-Powered Tomato Quality Detection
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              Instantly classify tomatoes into Ripe, Unripe, or Damaged categories using advanced CNN technology. Perfect for farmers, distributors, and quality inspectors.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                data-testid="predict-now-btn"
                onClick={() => (user ? navigate('/dashboard') : navigate('/signup'))}
                className="rounded-full px-8 py-6 bg-tomato-red hover:bg-tomato-red-dark text-white text-base font-medium transition-transform hover:-translate-y-1 active:translate-y-0"
              >
                Predict Now
              </Button>
              <Button
                data-testid="learn-more-btn"
                variant="outline"
                className="rounded-full px-8 py-6 bg-transparent border-2 border-foreground text-foreground hover:bg-foreground hover:text-white transition-colors text-base font-medium"
              >
                Learn More
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1769141841757-6b45963de0b5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAxODF8MHwxfHNlYXJjaHwyfHxyaXBlJTIwcmVkJTIwdG9tYXRvJTIwY2xvc2UlMjB1cHxlbnwwfHx8fDE3NzEwNzU2OTF8MA&ixlib=rb-4.1.0&q=85"
              alt="Fresh Tomatoes"
              className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full object-cover"
            />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 py-24"
        >
          <div data-testid="feature-instant-analysis" className="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow duration-300 p-8">
            <ScanLine className="w-12 h-12 text-tomato-red mb-4" />
            <h3 className="text-xl font-heading font-semibold mb-2 text-foreground">Instant Analysis</h3>
            <p className="text-muted-foreground">Upload an image and get results in seconds. Fast and reliable.</p>
          </div>
          <div data-testid="feature-high-accuracy" className="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow duration-300 p-8">
            <Activity className="w-12 h-12 text-sage-green mb-4" />
            <h3 className="text-xl font-heading font-semibold mb-2 text-foreground">High Accuracy</h3>
            <p className="text-muted-foreground">CNN-powered classification with confidence scores for each prediction.</p>
          </div>
          <div data-testid="feature-farmer-friendly" className="bg-white rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow duration-300 p-8">
            <CheckCircle2 className="w-12 h-12 text-sun-yellow mb-4" />
            <h3 className="text-xl font-heading font-semibold mb-2 text-foreground">Farmer Friendly</h3>
            <p className="text-muted-foreground">Simple interface designed for ease of use in the field.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
