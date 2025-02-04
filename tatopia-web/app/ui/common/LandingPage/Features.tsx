import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Lightbulb, Users, Target } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'Smart Learning',
    description: 'Adaptive AI that understands your learning style and pace',
  },
  {
    icon: Lightbulb,
    title: 'Instant Support',
    description: '24/7 assistance for all your academic queries',
  },
  {
    icon: Users,
    title: 'Collaborative',
    description: 'Seamless interaction between students and professors',
  },
  {
    icon: Target,
    title: 'Focused Growth',
    description: 'Personalized learning paths for optimal progress',
  },
];

export const Features = () => {
  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 pb-12">
      <div className="container mx-auto px-4">
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              className="bg-white/5 backdrop-blur-lg rounded-xl p-6 border border-purple-500/20
                         hover:bg-purple-500/10 hover:border-purple-400/30 transition-all duration-300
                         shadow-glow-sm hover:shadow-glow group"
            >
              <feature.icon className="w-8 h-8 text-purple-400 mb-4 group-hover:text-purple-300 transition-colors" />
              <h3 className="text-white text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-white/70 text-sm">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};