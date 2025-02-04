import React from 'react';
import Spline from '@splinetool/react-spline';
import { motion } from 'framer-motion';

export const LoadingSpline = () => {
  return (
    <div className="fixed inset-0 z-50 bg-black">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900/30 via-black to-black" />
      <div className="absolute inset-0">
        <Spline
          scene="https://prod.spline.design/loadingdisksanimation1-ac730e8e6ac88625248db01385d932f6/scene.splinecode"
          className="w-full h-full"
        />
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="absolute bottom-12 left-0 right-0 text-center"
      >
        <div className="text-white/90 text-lg font-medium">Loading...</div>
        <div className="mt-2 text-purple-400/70 text-sm">Please wait while we prepare your experience</div>
      </motion.div>
    </div>
  );
};