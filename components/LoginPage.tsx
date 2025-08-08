import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { GoogleIcon, MicrosoftIcon, LinkedInIcon, FacebookIcon, InstagramIcon } from './AuthIcons';
import { GlobeAltIcon } from './Icons';

const LoginPage = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = login(email, password);
    if (!success) {
      setError('Invalid credentials. Please try again.');
    }
  };

  const handleSocialLogin = (userEmail: string) => {
    login(userEmail);
  };

  const SocialButton = ({ icon, text, provider, userEmail }: { icon: React.ReactNode, text: string, provider: string, userEmail: string }) => (
    <button
      onClick={() => handleSocialLogin(userEmail)}
      className="w-full flex items-center justify-center p-3 my-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
      aria-label={`Sign in with ${provider}`}
    >
      {icon}
      <span className="text-sm font-bold text-gray-700">{text}</span>
    </button>
  );

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-xl">
        <div className="text-center">
            <div className="flex justify-center items-center mb-4">
                <GlobeAltIcon className="h-10 w-10 text-blue-600" />
                <h1 className="ml-3 text-3xl font-bold text-gray-800">GoVisaGlobal</h1>
            </div>
            <p className="text-gray-500">Sign in to continue to your visa guide</p>
        </div>

        <div className="space-y-3">
          <SocialButton icon={<GoogleIcon />} text="Sign in as Standard User" provider="Google" userEmail="standard@govisaglobal.com" />
          <SocialButton icon={<MicrosoftIcon />} text="Sign in as Admin" provider="Microsoft" userEmail="admin@govisaglobal.com" />
        </div>

        <div className="flex items-center justify-center">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="mx-4 text-sm font-bold text-gray-400">OR</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>

        <form className="space-y-6" onSubmit={handleLogin}>
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <div>
            <label htmlFor="email" className="sr-only">Email address</label>
            <input id="email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" placeholder="Email address" />
          </div>
          <div>
            <label htmlFor="password"className="sr-only">Password</label>
            <input id="password" name="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" placeholder="Password" />
          </div>
          <button type="submit" className="w-full py-3 px-4 text-sm font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
            Sign in with Email
          </button>
        </form>
        <p className="text-sm text-center text-gray-500">
            Don't have an account? <a href="#" className="font-bold text-blue-600 hover:underline">Sign up</a>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;