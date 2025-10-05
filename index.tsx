import React, { useState, useEffect } from 'react';
import { Sparkles, CreditCard, Image, Type, Tag, FileText, Menu, X, Zap, Check, Star, Clock, TrendingUp, Users, BarChart3, Play, ChevronDown, History, Download, Trash2, LogOut, Shield, Settings } from 'lucide-react';

export default function YouTubeSEOTool() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [activeTab, setActiveTab] = useState('generate');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [credits, setCredits] = useState(0);
  const [freeCredits, setFreeCredits] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoTopic, setVideoTopic] = useState('');
  const [generatedContent, setGeneratedContent] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  
  // API Configuration
  const [apiConfig, setApiConfig] = useState({
    geminiKey: 'AIzaSyBuRYu6IhGmGStJRvBEW1BcaRD5M2YZ7CU',
    supabaseUrl: 'https://pgxdozxuwhrsojupzdmc.supabase.co',
    supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBneGRvenh1d2hyc29qdXB6ZG1jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1MzU4NzMsImV4cCI6MjA3NTExMTg3M30.XR0_Fg79m-sY5wrfXWDwptCnRxWL8b-JlDABVbopH9o'
  });

  // Add custom font
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500;600;700;800;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    
    document.body.style.fontFamily = "'Rubik', sans-serif";
    
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  useEffect(() => {
    const savedConfig = localStorage.getItem('apiConfig');
    if (savedConfig) {
      setApiConfig(JSON.parse(savedConfig));
    }
    
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setCurrentPage(parsedUser.isAdmin ? 'admin' : 'dashboard');
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    if (apiConfig.supabaseUrl && apiConfig.supabaseKey) {
      // Load from Supabase
      try {
        const historyRes = await fetch(`${apiConfig.supabaseUrl}/rest/v1/history?user_email=eq.${user.email}&select=*&order=created_at.desc`, {
          headers: {
            'apikey': apiConfig.supabaseKey,
            'Authorization': `Bearer ${apiConfig.supabaseKey}`
          }
        });
        
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setHistory(historyData);
        }
        
        const creditsRes = await fetch(`${apiConfig.supabaseUrl}/rest/v1/users?email=eq.${user.email}&select=*`, {
          headers: {
            'apikey': apiConfig.supabaseKey,
            'Authorization': `Bearer ${apiConfig.supabaseKey}`
          }
        });
        
        if (creditsRes.ok) {
          const userData = await creditsRes.json();
          if (userData.length > 0) {
            setCredits(userData[0].paid_credits || 0);
            checkAndResetFreeCredits(userData[0]);
          }
        }
      } catch (error) {
        console.error('Supabase error:', error);
        loadFromLocalStorage();
      }
    } else {
      loadFromLocalStorage();
    }
  };

  const loadFromLocalStorage = () => {
    const savedHistory = JSON.parse(localStorage.getItem(`history_${user.email}`) || '[]');
    setHistory(savedHistory);
    
    const savedCredits = JSON.parse(localStorage.getItem(`credits_${user.email}`) || '{"paid": 0, "free": 5, "lastReset": null}');
    setCredits(savedCredits.paid);
    checkAndResetFreeCredits(savedCredits);
  };

  const checkAndResetFreeCredits = (savedCredits) => {
    const now = new Date();
    const lastReset = savedCredits.lastReset || savedCredits.last_reset ? new Date(savedCredits.lastReset || savedCredits.last_reset) : null;
    
    if (!lastReset || now.toDateString() !== lastReset.toDateString()) {
      setFreeCredits(5);
      const updatedCredits = {
        ...savedCredits,
        free: 5,
        lastReset: now.toISOString()
      };
      localStorage.setItem(`credits_${user.email}`, JSON.stringify(updatedCredits));
      
      if (apiConfig.supabaseUrl && apiConfig.supabaseKey) {
        updateSupabaseCredits(5, savedCredits.paid || 0);
      }
    } else {
      setFreeCredits(savedCredits.free || savedCredits.free_credits || 5);
    }
  };

  const updateSupabaseCredits = async (freeCredits, paidCredits) => {
    if (!apiConfig.supabaseUrl || !apiConfig.supabaseKey) return;
    
    try {
      await fetch(`${apiConfig.supabaseUrl}/rest/v1/users?email=eq.${user.email}`, {
        method: 'PATCH',
        headers: {
          'apikey': apiConfig.supabaseKey,
          'Authorization': `Bearer ${apiConfig.supabaseKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          free_credits: freeCredits,
          paid_credits: paidCredits,
          last_reset: new Date().toISOString()
        })
      });
    } catch (error) {
      console.error('Failed to update credits:', error);
    }
  };

  const saveToSupabase = async (content) => {
    if (!apiConfig.supabaseUrl || !apiConfig.supabaseKey) return;
    
    try {
      await fetch(`${apiConfig.supabaseUrl}/rest/v1/history`, {
        method: 'POST',
        headers: {
          'apikey': apiConfig.supabaseKey,
          'Authorization': `Bearer ${apiConfig.supabaseKey}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          user_email: user.email,
          topic: content.topic,
          title: content.title,
          description: content.description,
          tags: content.tags,
          thumbnail_prompt: content.thumbnailPrompt,
          created_at: content.timestamp
        })
      });
    } catch (error) {
      console.error('Failed to save to Supabase:', error);
    }
  };

  const callGeminiAPI = async (topic) => {
    if (!apiConfig.geminiKey) {
      throw new Error('Gemini API key not configured');
    }

    const prompt = `You are a YouTube SEO expert. Generate optimized content for a YouTube video about: "${topic}"

Please provide:
1. A catchy, SEO-optimized title (max 60 characters)
2. A detailed description with timestamps, hashtags, and call-to-action
3. 8-10 relevant tags
4. A thumbnail design prompt

Format your response as JSON:
{
  "title": "...",
  "description": "...",
  "tags": ["tag1", "tag2", ...],
  "thumbnailPrompt": "..."
}`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiConfig.geminiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error('Gemini API request failed');
      }

      const data = await response.json();
      const textResponse = data.candidates[0].content.parts[0].text;
      
      // Extract JSON from response
      const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Failed to parse Gemini response');
    } catch (error) {
      console.error('Gemini API error:', error);
      throw error;
    }
  };

  const handleSignIn = (email, password) => {
    const mockUser = {
      email: email,
      name: email.split('@')[0],
      isAdmin: email === 'admin@tubeboost.ai'
    };
    setUser(mockUser);
    localStorage.setItem('currentUser', JSON.stringify(mockUser));
    setCurrentPage(mockUser.isAdmin ? 'admin' : 'dashboard');
  };

  const handleSignUp = async (email, password, name) => {
    const newUser = {
      email: email,
      name: name,
      isAdmin: false
    };
    setUser(newUser);
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    
    localStorage.setItem(`credits_${email}`, JSON.stringify({
      paid: 0,
      free: 5,
      lastReset: new Date().toISOString()
    }));
    localStorage.setItem(`history_${email}`, JSON.stringify([]));
    
    // Create user in Supabase if configured
    if (apiConfig.supabaseUrl && apiConfig.supabaseKey) {
      try {
        await fetch(`${apiConfig.supabaseUrl}/rest/v1/users`, {
          method: 'POST',
          headers: {
            'apikey': apiConfig.supabaseKey,
            'Authorization': `Bearer ${apiConfig.supabaseKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
          },
          body: JSON.stringify({
            email: email,
            name: name,
            free_credits: 5,
            paid_credits: 0,
            last_reset: new Date().toISOString()
          })
        });
      } catch (error) {
        console.error('Failed to create user in Supabase:', error);
      }
    }
    
    setFreeCredits(5);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
    setCurrentPage('landing');
  };

  const handleGenerate = async () => {
    if (!videoTopic.trim()) {
      alert('Please enter a video topic');
      return;
    }
    
    const totalCredits = credits + freeCredits;
    if (totalCredits <= 0) {
      alert('No credits remaining. Please purchase a plan or wait for free credits to reset.');
      return;
    }

    setIsGenerating(true);
    
    try {
      let aiContent;
      
      if (apiConfig.geminiKey) {
        // Use Gemini AI
        aiContent = await callGeminiAPI(videoTopic);
      } else {
        // Fallback to mock data
        aiContent = {
          title: `${videoTopic} | Complete Guide for Beginners 2025`,
          description: `Learn everything about ${videoTopic} in this comprehensive guide. Perfect for beginners!\n\n⏱️ Timestamps:\n0:00 - Introduction\n2:30 - Getting Started\n5:45 - Advanced Tips\n10:20 - Conclusion\n\n💡 Don't forget to LIKE, SUBSCRIBE, and hit the BELL!\n\n#${videoTopic.replace(/\s+/g, '')} #Tutorial #Guide #HowTo #2025`,
          tags: [
            videoTopic.toLowerCase(),
            `${videoTopic} tutorial`,
            `${videoTopic} guide`,
            `how to ${videoTopic}`,
            'beginners guide',
            'step by step',
            'tips and tricks',
            '2025'
          ],
          thumbnailPrompt: `Bold YouTube thumbnail: Large bold text "${videoTopic}", vibrant gradient colors (red, yellow, blue), excited face expression, high contrast, arrows pointing to key elements, professional design, 1280x720px, eye-catching`
        };
      }
      
      const newContent = {
        id: Date.now(),
        topic: videoTopic,
        timestamp: new Date().toISOString(),
        ...aiContent
      };
      
      setGeneratedContent(newContent);
      
      // Update credits
      if (freeCredits > 0) {
        const newFreeCredits = freeCredits - 1;
        setFreeCredits(newFreeCredits);
        const creditsData = JSON.parse(localStorage.getItem(`credits_${user.email}`));
        creditsData.free = newFreeCredits;
        localStorage.setItem(`credits_${user.email}`, JSON.stringify(creditsData));
        await updateSupabaseCredits(newFreeCredits, credits);
      } else {
        const newPaidCredits = credits - 1;
        setCredits(newPaidCredits);
        const creditsData = JSON.parse(localStorage.getItem(`credits_${user.email}`));
        creditsData.paid = newPaidCredits;
        localStorage.setItem(`credits_${user.email}`, JSON.stringify(creditsData));
        await updateSupabaseCredits(freeCredits, newPaidCredits);
      }
      
      // Save to history
      const updatedHistory = [newContent, ...history];
      setHistory(updatedHistory);
      localStorage.setItem(`history_${user.email}`, JSON.stringify(updatedHistory));
      await saveToSupabase(newContent);
      
      setVideoTopic('');
    } catch (error) {
      alert('Failed to generate content: ' + error.message);
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteHistoryItem = async (id) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem(`history_${user.email}`, JSON.stringify(updatedHistory));
    
    if (apiConfig.supabaseUrl && apiConfig.supabaseKey) {
      try {
        await fetch(`${apiConfig.supabaseUrl}/rest/v1/history?id=eq.${id}`, {
          method: 'DELETE',
          headers: {
            'apikey': apiConfig.supabaseKey,
            'Authorization': `Bearer ${apiConfig.supabaseKey}`
          }
        });
      } catch (error) {
        console.error('Failed to delete from Supabase:', error);
      }
    }
  };

  const loadFromHistory = (item) => {
    setGeneratedContent(item);
    setShowHistory(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const SettingsModal = () => (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">API Configuration</h2>
          <button
            onClick={() => setShowSettings(false)}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Gemini API Key</label>
            <input
              type="password"
              value={apiConfig.geminiKey}
              onChange={(e) => setApiConfig({...apiConfig, geminiKey: e.target.value})}
              placeholder="Enter your Gemini API key"
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
            />
            <p className="text-xs text-gray-400 mt-2">
              Get your key from: <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">Google AI Studio</a>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Supabase URL</label>
            <input
              type="text"
              value={apiConfig.supabaseUrl}
              onChange={(e) => setApiConfig({...apiConfig, supabaseUrl: e.target.value})}
              placeholder="https://xxxxx.supabase.co"
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Supabase Anon Key</label>
            <input
              type="password"
              value={apiConfig.supabaseKey}
              onChange={(e) => setApiConfig({...apiConfig, supabaseKey: e.target.value})}
              placeholder="Enter your Supabase anon key"
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
            />
            <p className="text-xs text-gray-400 mt-2">
              Get your keys from: <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer" className="text-purple-400 hover:text-purple-300">Supabase Dashboard</a>
            </p>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <h3 className="font-semibold mb-2 text-blue-400">Supabase Schema Setup</h3>
            <p className="text-sm text-gray-300 mb-2">Run these SQL commands in your Supabase SQL Editor:</p>
            <pre className="text-xs bg-black/30 p-3 rounded overflow-x-auto">
{`-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  free_credits INT DEFAULT 5,
  paid_credits INT DEFAULT 0,
  last_reset TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- History table
CREATE TABLE history (
  id SERIAL PRIMARY KEY,
  user_email TEXT NOT NULL,
  topic TEXT,
  title TEXT,
  description TEXT,
  tags TEXT[],
  thumbnail_prompt TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);`}
            </pre>
          </div>

          <button
            onClick={() => {
              localStorage.setItem('apiConfig', JSON.stringify(apiConfig));
              setShowSettings(false);
              alert('Settings saved! Reload the page to apply changes.');
            }}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-semibold"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );

  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      <header className="backdrop-blur-xl bg-white/5 border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold">TubeBoost AI</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={() => setCurrentPage('signin')}
                className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => setCurrentPage('signup')}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-semibold transition-all"
              >
                Get Started
              </button>
            </div>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="space-y-8">
          <div className="inline-block px-4 py-2 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-sm font-semibold mb-4">
            Powered by Gemini AI
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent leading-tight">
            Create Viral YouTube<br />Content in Seconds
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">
            AI-powered tool that generates SEO-optimized titles, descriptions, tags, and custom thumbnails. Boost your views and grow your channel faster.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => setCurrentPage('signup')}
              className="px-8 py-4 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-semibold text-lg transition-all transform hover:scale-105"
            >
              Start Free - 5 Credits Daily
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-20">
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-4xl font-bold text-purple-400 mb-2">10K+</div>
            <div className="text-gray-400">Content Creators</div>
          </div>
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-4xl font-bold text-pink-400 mb-2">500K+</div>
            <div className="text-gray-400">Videos Optimized</div>
          </div>
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="text-4xl font-bold text-blue-400 mb-2">95%</div>
            <div className="text-gray-400">Success Rate</div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Everything You Need to Go Viral</h2>
          <p className="text-xl text-gray-400">AI-powered tools designed for YouTube success</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-4">
              <Type className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">SEO Titles</h3>
            <p className="text-gray-400">Generate click-worthy titles optimized for YouTube search</p>
          </div>

          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
            <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-pink-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Smart Descriptions</h3>
            <p className="text-gray-400">AI-crafted descriptions with timestamps and hashtags</p>
          </div>

          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-4">
              <Tag className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Trending Tags</h3>
            <p className="text-gray-400">Discover high-performing tags to maximize reach</p>
          </div>

          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all">
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center mb-4">
              <Image className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Custom Thumbnails</h3>
            <p className="text-gray-400">AI-generated thumbnail designs that grab attention</p>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          {[
            {
              q: "How does the free credit system work?",
              a: "You get 5 free credits every day that reset at midnight. No credit card required!"
            },
            {
              q: "What AI technology powers TubeBoost?",
              a: "We use Google's Gemini AI to generate highly optimized YouTube content."
            },
            {
              q: "Can I save and reuse my generated content?",
              a: "Yes! All your generated content is automatically saved in your history."
            }
          ].map((faq, idx) => (
            <details key={idx} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-6 group">
              <summary className="flex items-center justify-between cursor-pointer font-semibold text-lg">
                {faq.q}
                <ChevronDown className="w-5 h-5 group-open:rotate-180 transition-transform" />
              </summary>
              <p className="mt-4 text-gray-400">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400 text-sm">
            <p>© 2025 TubeBoost AI. All rights reserved. Powered by Gemini AI.</p>
          </div>
        </div>
      </footer>
    </div>
  );

  const SignInPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
            <p className="text-gray-400">Sign in to continue to TubeBoost AI</p>
          </div>

          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8">
            <form onSubmit={(e) => {
              e.preventDefault();
              handleSignIn(email, password);
            }} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
                  placeholder="Password"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-semibold transition-all"
              >
                Sign In
              </button>
            </form>

            <div className="mt-6 text-center space-y-2">
              <button
                onClick={() => setCurrentPage('signup')}
                className="text-purple-400 hover:text-purple-300"
              >
                Don't have an account? Sign up
              </button>
              <br />
              <button
                onClick={() => setCurrentPage('landing')}
                className="text-gray-400 hover:text-gray-300 text-sm"
              >
                Back to home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const SignUpPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');

    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Create Account</h1>
            <p className="text-gray-400">Start with 5 free credits daily</p>
          </div>

          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-8">
            <form onSubmit={(e) => {
              e.preventDefault();
              handleSignUp(email, password, name);
            }} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
                  placeholder="Password"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 font-semibold transition-all"
              >
                Create Account
              </button>
            </form>

            <div className="mt-6 text-center space-y-2">
              <button
                onClick={() => setCurrentPage('signin')}
                className="text-purple-400 hover:text-purple-300"
              >
                Already have an account? Sign in
              </button>
              <br />
              <button
                onClick={() => setCurrentPage('landing')}
                className="text-gray-400 hover:text-gray-300 text-sm"
              >
                Back to home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const Dashboard = () => (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      <header className="backdrop-blur-xl bg-white/5 border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="text-xl font-bold">TubeBoost AI</span>
            </div>

            <nav className="hidden md:flex items-center gap-6">
              <button
                onClick={() => {setActiveTab('generate'); setShowHistory(false);}}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'generate' && !showHistory ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Generate
              </button>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className={`px-4 py-2 rounded-lg transition-all ${
                  showHistory ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                History
              </button>
              <button
                onClick={() => {setActiveTab('pricing'); setShowHistory(false);}}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'pricing' && !showHistory ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                Pricing
              </button>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10">
                  <Zap className="w-4 h-4 text-yellow-400" />
                  <span className="font-semibold">{freeCredits}</span>
                  <span className="text-gray-400 text-sm">free</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10">
                  <CreditCard className="w-4 h-4 text-purple-400" />
                  <span className="font-semibold">{credits}</span>
                  <span className="text-gray-400 text-sm">paid</span>
                </div>
                <button
                  onClick={() => setShowSettings(true)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
                >
                  <Settings className="w-5 h-5" />
                </button>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-all"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </nav>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-white/5"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showHistory ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold">Generation History</h2>
              <button
                onClick={() => setShowHistory(false)}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10"
              >
                Back
              </button>
            </div>

            {history.length === 0 ? (
              <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
                <History className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No history yet. Start generating content!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item.id} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold mb-2">{item.topic}</h3>
                        <p className="text-sm text-gray-400">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => loadFromHistory(item)}
                          className="p-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-400"
                        >
                          <Download className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => deleteHistoryItem(item.id)}
                          className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-400">Title:</span>
                        <p className="text-gray-200">{item.title}</p>
                      </div>
                      <div>
                        <span className="text-gray-400">Tags:</span>
                        <p className="text-gray-200">{item.tags.join(', ')}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'generate' ? (
          <div className="space-y-8">
            <div className="text-center space-y-4 py-8">
              <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
                Generate YouTube Content
              </h1>
              <p className="text-lg text-gray-400">
                Enter your video topic and let AI create optimized content
              </p>
            </div>

            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">Video Topic</label>
                  <input
                    type="text"
                    value={videoTopic}
                    onChange={(e) => setVideoTopic(e.target.value)}
                    placeholder="e.g., How to cook pasta like a pro"
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none"
                  />
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || (credits + freeCredits) <= 0}
                  className="w-full py-4 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed font-semibold transition-all flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Content (1 Credit)
                    </>
                  )}
                </button>
              </div>
            </div>

            {generatedContent && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-purple-400">
                    <Type className="w-5 h-5" />
                    <h3 className="font-semibold">Optimized Title</h3>
                  </div>
                  <p className="text-gray-200">{generatedContent.title}</p>
                  <button 
                    onClick={() => copyToClipboard(generatedContent.title)}
                    className="text-sm text-purple-400 hover:text-purple-300"
                  >
                    Copy to clipboard
                  </button>
                </div>

                <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-pink-400">
                    <FileText className="w-5 h-5" />
                    <h3 className="font-semibold">SEO Description</h3>
                  </div>
                  <p className="text-gray-200 text-sm whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {generatedContent.description}
                  </p>
                  <button 
                    onClick={() => copyToClipboard(generatedContent.description)}
                    className="text-sm text-pink-400 hover:text-pink-300"
                  >
                    Copy to clipboard
                  </button>
                </div>

                <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-blue-400">
                    <Tag className="w-5 h-5" />
                    <h3 className="font-semibold">Trending Tags</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {generatedContent.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/30 text-sm text-blue-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button 
                    onClick={() => copyToClipboard(generatedContent.tags.join(', '))}
                    className="text-sm text-blue-400 hover:text-blue-300"
                  >
                    Copy all tags
                  </button>
                </div>

                <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 space-y-3">
                  <div className="flex items-center gap-2 text-green-400">
                    <Image className="w-5 h-5" />
                    <h3 className="font-semibold">Thumbnail Prompt</h3>
                  </div>
                  <p className="text-gray-200 text-sm">
                    {generatedContent.thumbnailPrompt}
                  </p>
                  <button 
                    onClick={() => copyToClipboard(generatedContent.thumbnailPrompt)}
                    className="text-sm text-green-400 hover:text-green-300"
                  >
                    Copy prompt
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="text-center space-y-4 py-8">
              <h2 className="text-4xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
                Choose Your Plan
              </h2>
              <p className="text-lg text-gray-400">Get more credits to supercharge your content</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  name: 'Starter',
                  price: '$9',
                  credits: 100,
                  features: ['100 Credits/month', 'SEO Titles', 'Descriptions', 'Tags', 'Email Support']
                },
                {
                  name: 'Pro',
                  price: '$29',
                  credits: 500,
                  features: ['500 Credits/month', 'All Starter features', 'Priority Support', 'A/B Testing', 'Analytics'],
                  popular: true
                },
                {
                  name: 'Enterprise',
                  price: '$99',
                  credits: 2500,
                  features: ['2500 Credits/month', 'All Pro features', 'API Access', 'Dedicated Manager', 'Custom Integration']
                }
              ].map((plan, idx) => (
                <div
                  key={idx}
                  className={`backdrop-blur-xl rounded-2xl p-6 transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-2 border-purple-500/50'
                      : 'bg-white/5 border border-white/10'
                  }`}
                >
                  {plan.popular && (
                    <div className="flex items-center justify-center gap-1 mb-4">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-semibold text-yellow-400">MOST POPULAR</span>
                    </div>
                  )}

                  <div className="text-center space-y-4 mb-6">
                    <h3 className="text-2xl font-bold">{plan.name}</h3>
                    <div className="text-4xl font-bold">{plan.price}</div>
                    <div className="text-gray-400">per month</div>
                    <div className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-white/5">
                      <Zap className="w-4 h-4 text-yellow-400" />
                      <span className="font-semibold">{plan.credits} Credits</span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500'
                      : 'bg-white/10 hover:bg-white/20'
                  }`}>
                    Get Started
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );

  const AdminPage = () => {
    useEffect(() => {
      const users = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('history_')) {
          const email = key.replace('history_', '');
          const history = JSON.parse(localStorage.getItem(key) || '[]');
          users.push({ email, generations: history.length });
        }
      }
      setAllUsers(users);
    }, []);

    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
        <header className="backdrop-blur-xl bg-white/5 border-b border-white/10 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Shield className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold">Admin Dashboard</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowSettings(true)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10"
                >
                  <Settings className="w-5 h-5" />
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-4xl font-bold mb-8">Admin Overview</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                  <Users className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <div className="text-3xl font-bold">{allUsers.length}</div>
                  <div className="text-gray-400">Total Users</div>
                </div>
              </div>
            </div>

            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-pink-400" />
                </div>
                <div>
                  <div className="text-3xl font-bold">
                    {allUsers.reduce((sum, u) => sum + u.generations, 0)}
                  </div>
                  <div className="text-gray-400">Total Generations</div>
                </div>
              </div>
            </div>

            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <div className="text-3xl font-bold">
                    {allUsers.filter(u => u.generations > 0).length}
                  </div>
                  <div className="text-gray-400">Active Users</div>
                </div>
              </div>
            </div>
          </div>

          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
            <h2 className="text-2xl font-bold mb-6">User Activity</h2>
            <div className="space-y-4">
              {allUsers.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No users yet</p>
              ) : (
                allUsers.map((user, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-lg bg-white/5">
                    <div>
                      <div className="font-semibold">{user.email}</div>
                      <div className="text-sm text-gray-400">{user.generations} generations</div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-sm">
                      <Zap className="w-4 h-4" />
                      {user.generations}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    );
  };

  if (currentPage === 'landing') return (
    <>
      <LandingPage />
      {showSettings && <SettingsModal />}
    </>
  );
  if (currentPage === 'signin') return <SignInPage />;
  if (currentPage === 'signup') return <SignUpPage />;
  if (currentPage === 'dashboard') return (
    <>
      <Dashboard />
      {showSettings && <SettingsModal />}
    </>
  );
  if (currentPage === 'admin') return (
    <>
      <AdminPage />
      {showSettings && <SettingsModal />}
    </>
  );
  
  return <LandingPage />;
}
