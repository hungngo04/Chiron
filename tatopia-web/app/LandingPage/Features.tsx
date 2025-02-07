import React from 'react';
import "./styles/Features.css";
import { Brain, Lightbulb, Users, Target } from 'lucide-react';

const features = [
  {
    icon: <Brain className="feature-icon" />,
    title: 'Controlled Reliability',
    description: 'Upload materials and control Chiron\'s sources of information'
  },
  {
    icon: <Lightbulb className="feature-icon" />,
    title: 'Persistent Memory',
    description: 'Never forgets any details from past conversations'
  },
  {
    icon: <Users className="feature-icon" />,
    title: 'Personal Touch',
    description: 'Tailored responses based on each student\'s characteristics'
  },
  {
    icon: <Target className="feature-icon" />,
    title: 'Track Performance',
    description: 'Gain insights into your students\' comprehension'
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