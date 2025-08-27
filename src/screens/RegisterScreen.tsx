// src/screens/RegisterScreen.tsx
import React, { useState, useMemo } from 'react';
import type { Page } from '../types';
import { register } from '../api'; // Assuming you have a register function in api.ts
import { ChevronLeftIcon, UserIcon, LockClosedIcon, EyeIcon, EyeSlashIcon } from '../components/Icons';

interface RegisterScreenProps {
  setPage: (page: Page) => void;
}

// Helper functions for password strength
const hasNumber = (str: string) => /\d/.test(str);
const hasSpecialChar = (str: string) => /[!@#$%^&*(),.?":{}|<>]/.test(str);
const hasUpperCase = (str: string) => /[A-Z]/.test(str);

// Configuration for the password strength meter
const strengthConfig = {
  0: { label: 'Too short', color: 'bg-gray-700', textColor: 'text-gray-400' },
  1: { label: 'Weak', color: 'bg-red-500', textColor: 'text-red-400' },
  2: { label: 'Fair', color: 'bg-yellow-500', textColor: 'text-yellow-400' },
  3: { label: 'Good', color: 'bg-blue-500', textColor: 'text-blue-400' },
  4: { label: 'Strong', color: 'bg-green-500', textColor: 'text-green-400' },
};

const RegisterScreen: React.FC<RegisterScreenProps> = ({ setPage }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (hasNumber(password)) score++;
    if (hasSpecialChar(password)) score++;
    if (hasUpperCase(password)) score++;
    if (password.length < 6) return 0; // Override if too short
    return score;
  }, [password]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    
    if (passwordStrength < 3) {
      setError("Password is not strong enough. It must be 'Good' or 'Strong'.");
      return;
    }

    try {
      await register({ username, password });
      alert('Registration successful! Please sign in.');
      setPage('Login');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try another username.');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-900 text-white relative">
      <header className="absolute top-0 left-0 w-full flex items-center p-4">
        <button 
          onClick={() => setPage('Login')} 
          className="flex items-center p-2 rounded-full hover:bg-gray-700/50 transition-colors" 
          aria-label="Back to Login"
        >
          <ChevronLeftIcon className="w-6 h-6 text-white" />
          <span className="ml-2 font-semibold hidden sm:inline">Back to Login</span>
        </button>
      </header>
      
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold text-center mb-8 text-white">Create Account</h1>
        <form onSubmit={handleRegister} className="space-y-4">
          {/* Username Input */}
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <UserIcon className="h-5 w-5 text-gray-500" />
              </span>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Choose a username" autoComplete="username" required />
            </div>
          </div>
          {/* Password Input */}
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <LockClosedIcon className="h-5 w-5 text-gray-500" />
              </span>
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Create a password" autoComplete="new-password" required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-300" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
            {/* Password Strength Meter */}
            {password.length > 0 && (
              <div className="mt-2">
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4].map(level => (
                    <div key={level} className={`h-1.5 flex-1 rounded-full transition-colors ${passwordStrength >= level ? strengthConfig[passwordStrength as keyof typeof strengthConfig].color : 'bg-gray-700'}`}></div>
                  ))}
                </div>
                <p className={`text-xs mt-1 ${strengthConfig[passwordStrength as keyof typeof strengthConfig].textColor}`}>
                  Password strength: {strengthConfig[passwordStrength as keyof typeof strengthConfig].label}
                </p>
              </div>
            )}
          </div>
          {/* Confirm Password Input */}
          <div>
            <label className="text-sm font-bold text-gray-400 block mb-2">Confirm Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <LockClosedIcon className="h-5 w-5 text-gray-500" />
              </span>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-3 pl-10 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Confirm your password" autoComplete="new-password" required />
            </div>
          </div>
          
          {error && <p className="text-red-400 text-sm text-center -mb-2">{error}</p>}
          <div className="pt-2">
            <button type="submit" className="w-full p-3 bg-indigo-600 rounded-lg font-semibold text-white hover:bg-indigo-500 transition-colors disabled:bg-indigo-800/60 disabled:cursor-not-allowed" disabled={passwordStrength < 3}>
              Register
            </button>
          </div>
        </form>
        
        {/* V--- "BACK TO LOGIN" LINK AT THE BOTTOM ---V */}
        <p className="text-center text-gray-400 mt-6">
          Already have an account? <button onClick={() => setPage('Login')} className="font-semibold text-indigo-400 hover:underline">Sign In</button>
        </p>

      </div>
    </div>
  );
};

export default RegisterScreen;