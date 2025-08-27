// src/screens/LoginScreen.tsx
import React, { useState } from 'react';
import type { Page, User } from '../types';
import { UserIcon, LockClosedIcon, EyeIcon, EyeSlashIcon, BookOpenIcon } from '../components/Icons';
import { login } from '../api';

interface LoginScreenProps {
  setPage: (page: Page) => void;
  // V--- THIS IS THE LINE THAT IS FIXED ---V
  // Add purchasedBookIds to the expected type
  onLoginSuccess: (loginData: User & { token: string; purchasedBookIds: number[] }) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ setPage, onLoginSuccess }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      // The login API function returns the full data object including purchasedBookIds
      const data = await login({ username, password });
      
      onLoginSuccess(data);
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen p-4 bg-gray-900 text-white">
      <div className="w-full max-w-sm">
        
        {/* V--- THE LOGO AND WELCOME TEXT IS RETAINED ---V */}
        <div className="flex flex-col items-center mb-8">
          <BookOpenIcon className="w-20 h-20 text-indigo-400" />
          <h1 className="text-4xl font-bold text-center mt-4 text-white">Nisha Academy</h1>
          <p className="text-gray-400 mt-2">Sign in to continue</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><UserIcon className="h-5 w-5 text-gray-500" /></span>
              <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" autoComplete="username" />
            </div>
          </div>
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3"><LockClosedIcon className="h-5 w-5 text-gray-500" /></span>
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" autoComplete="current-password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-300" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          <button type="submit" className="w-full p-3 bg-indigo-600 rounded-lg font-semibold text-white hover:bg-indigo-500 transition-colors">Login</button>
        </form>
        <p className="text-center text-gray-400 mt-6">
          Don't have an account? <button onClick={() => setPage('Register')} className="font-semibold text-indigo-400 hover:underline">Register</button>
        </p>
      </div>
    </div>
  );
};

export default LoginScreen;