import React from 'react';
import "./styles/Features.css";
import { Brain, Lightbulb, Users, Target } from 'lucide-react';

const features = [
  {
    icon: <Brain className="feature-icon" />,
    title: 'Smart Learning',
    description: 'Adaptive AI that understands your learning style and pace.'
  },
  {
    icon: <Lightbulb className="feature-icon" />,
    title: 'Instant Support',
    description: '24/7 assistance for all your academic queries.'
  },
  {
    icon: <Users className="feature-icon" />,
    title: 'Collaborative',
    description: 'Seamless interaction between students and professors.'
  },
  {
    icon: <Target className="feature-icon" />,
    title: 'Focused Growth',
    description: 'Personalized learning paths for optimal progress.'
  }
];

export const Features = () => {
  return (
    <div className="features-container">
      {features.map((feature, index) => (
        <div key={index} className="feature-card">
          {feature.icon}
          <h3 className="feature-title">{feature.title}</h3>
          <p className="feature-description">{feature.description}</p>
        </div>
      ))}
    </div>
  );
};

export default Features;