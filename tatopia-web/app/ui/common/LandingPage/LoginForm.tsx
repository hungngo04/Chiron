import React from 'react';
import { motion } from 'framer-motion';
import { Lock, User } from 'lucide-react';

interface LoginFormProps {
  userType: 'student' | 'professor';
}

export const LoginForm = ({ userType }: LoginFormProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="w-full max-w-md p-8 rounded-2xl bg-white/5 backdrop-blur-lg border border-purple-500/20 shadow-glow"
    >
      <h2 className="text-3xl font-bold text-center mb-8 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-500">
        {userType === 'student' ? 'Student Login' : 'Professor Login'}
      </h2>
      <form className="space-y-6">
        <div className="space-y-2">
          <label className="text-white/90 text-sm font-medium">Username</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
            <input
              type="text"
              className="w-full pl-12 pr-4 py-3 rounded-lg bg-white/5 border border-purple-500/20 text-white placeholder-white/50
                       focus:outline-none focus:border-purple-400/50 focus:ring-1 focus:ring-purple-400/50 transition-all duration-300"
              placeholder="Enter your username"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-white/90 text-sm font-medium">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
            <input
              type="password"
              className="w-full pl-12 pr-4 py-3 rounded-lg bg-white/5 border border-purple-500/20 text-white placeholder-white/50
                       focus:outline-none focus:border-purple-400/50 focus:ring-1 focus:ring-purple-400/50 transition-all duration-300"
              placeholder="Enter your password"
            />
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 text-white font-medium
                   hover:from-purple-600 hover:to-blue-600 transition-all duration-300 shadow-glow
                   hover:shadow-glow-lg"
        >
          Sign In
        </motion.button>
      </form>
      <div className="mt-6 text-center">
        <a href="#" className="text-purple-400 hover:text-purple-300 text-sm transition-colors">
          Forgot your password?
        </a>
      </div>
    </motion.div>
  );
};