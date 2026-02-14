import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { Leaf, Upload, LogOut, Image as ImageIcon } from 'lucide-react';
import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout, token } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setResult(null);
    } else {
      toast.error('Please select a valid image file');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      toast.error('Please select an image first');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const response = await axios.post(`${API_URL}/predict`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data);
      toast.success('Classification complete!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Classification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadAnother = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen gradient-bg">
      <nav className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Leaf className="w-8 h-8 text-sage-green" />
          <span className="text-2xl font-heading font-bold text-foreground">Food Life</span>
        </div>
        <div className="flex items-center gap-4">
          <span data-testid="user-name-display" className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
          <Button
            data-testid="logout-btn"
            onClick={handleLogout}
            variant="outline"
            className="rounded-full px-6 py-2 border-2 border-foreground hover:bg-foreground hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-heading font-bold text-foreground mb-4">Tomato Quality Analysis</h1>
          <p className="text-base sm:text-lg text-muted-foreground">Upload a tomato image to get instant quality classification</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div data-testid="upload-section" className="space-y-6">
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-8">
              <h2 className="text-xl font-heading font-semibold mb-4 text-foreground">Upload Image</h2>
              <div
                data-testid="upload-zone"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`upload-zone rounded-xl p-12 text-center cursor-pointer ${isDragging ? 'dragover' : ''}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  data-testid="file-input"
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileSelect(e.target.files[0])}
                  className="hidden"
                />
                {preview ? (
                  <div className="space-y-4">
                    <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-xl" />
                    <p className="text-sm text-muted-foreground">{selectedFile?.name}</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ImageIcon className="w-16 h-16 mx-auto text-sage-green" />
                    <div>
                      <p className="text-base font-medium text-foreground">Drag & Drop your image here</p>
                      <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-4">
                <Button
                  data-testid="submit-prediction-btn"
                  onClick={handleSubmit}
                  disabled={!selectedFile || loading}
                  className="flex-1 h-14 rounded-full bg-tomato-red hover:bg-tomato-red-dark text-white text-base font-medium transition-transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Analyzing...' : 'Analyze Quality'}
                </Button>
                {preview && (
                  <Button
                    data-testid="upload-another-btn"
                    onClick={handleUploadAnother}
                    variant="outline"
                    className="h-14 rounded-full px-6 border-2 border-foreground hover:bg-foreground hover:text-white transition-colors"
                  >
                    <Upload className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div data-testid="result-section" className="space-y-6">
            {result ? (
              <div className="result-card bg-white rounded-2xl border border-stone-200 shadow-sm p-8">
                <h2 className="text-xl font-heading font-semibold mb-6 text-foreground">Analysis Result</h2>
                
                <div className="space-y-6">
                  <div className="text-center">
                    <div
                      data-testid="prediction-badge"
                      className={`inline-block px-8 py-4 rounded-full text-2xl font-heading font-bold ${
                        result.prediction === 'Ripe'
                          ? 'badge-ripe'
                          : result.prediction === 'Unripe'
                          ? 'badge-unripe'
                          : 'badge-damaged'
                      }`}
                    >
                      {result.prediction}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-stone-600 uppercase tracking-wider">Confidence Score</span>
                      <span data-testid="confidence-score" className="text-2xl font-heading font-bold text-foreground">
                        {(result.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-stone-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="h-full bg-tomato-red transition-all duration-1000 ease-out"
                        style={{ width: `${result.confidence * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-stone-200">
                    <h3 className="text-sm font-medium text-stone-600 uppercase tracking-wider mb-3">Interpretation</h3>
                    <p className="text-muted-foreground">
                      {result.prediction === 'Ripe' &&
                        'This tomato is ripe and ready for consumption or sale. It has reached optimal maturity.'}
                      {result.prediction === 'Unripe' &&
                        'This tomato is unripe and needs more time to mature. Store properly until it ripens.'}
                      {result.prediction === 'Damaged' &&
                        'This tomato shows signs of damage. Inspect for quality issues and consider sorting separately.'}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-8 text-center">
                <div className="text-muted-foreground py-12">
                  <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p>Upload and analyze an image to see results here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
