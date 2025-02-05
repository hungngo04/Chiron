import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ChevronRight } from 'lucide-react';

export const Hero = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center z-10 w-full max-w-4xl px-4"
    >
      <motion.div 
        className="flex items-center justify-center gap-2 mb-4"
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring" }}
      >
        <Sparkles className="w-8 h-8 text-purple-400 animate-pulse-slow" />
        <h1 className="text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-purple-500 to-blue-500 drop-shadow-[0_0_15px_rgba(183,148,244,0.3)]">
          AI TA
        </h1>
      </motion.div>
      <motion.p 
        className="text-xl text-white/90 max-w-2xl mx-auto mb-8 leading-relaxed drop-shadow-[0_0_10px_rgba(183,148,244,0.2)]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        Experience the future of education with personalized AI teaching assistants
        for every subject in your college journey. Enhanced learning, instant support,
        and intelligent feedback at your fingertips.
      </motion.p>
      <motion.div
        className="flex items-center justify-center gap-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-8 py-3 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-medium
                   hover:from-purple-600 hover:to-blue-600 transition-all duration-300 shadow-glow
                   flex items-center gap-2 hover:shadow-glow-lg"
        >
          Get Started
          <ChevronRight className="w-4 h-4" />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-8 py-3 rounded-full bg-white/5 backdrop-blur-sm text-white font-medium
                   hover:bg-purple-500/10 transition-all duration-300 border border-purple-500/20
                   hover:border-purple-400/30 shadow-glow-sm hover:shadow-glow"
        >
          Learn More
        </motion.button>
      </motion.div>
    </motion.div>
  );
};