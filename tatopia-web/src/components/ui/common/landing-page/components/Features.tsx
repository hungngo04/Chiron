import React from 'react';
import "./styles/Features.css";
import { Brain, Lightbulb, Users, Target } from 'lucide-react';

const features = [
  {
    icon: <Brain />,
    title: 'Controlled Reliability',
    description: 'Upload course materials and control exactly what knowledge Chiron can access and reference.'
  },
  {
    icon: <Lightbulb />,
    title: 'Persistent Memory',
    description: 'Chiron remembers every detail from past student conversations, creating continuity in learning.'
  },
  {
    icon: <Users />,
    title: 'Personal Touch',
    description: 'Provides tailored responses based on each student\'s learning style and progress.'
  },
  {
    icon: <Target />,
    title: 'Track Performance',
    description: 'Gain valuable insights into student comprehension and identify knowledge gaps.'
  }
];

export const Features = () => {
  return (
    <div className="features-section" id="features">
      <div className="features-grid">
        {features.map((feature, index) => (
          <div key={index} className="feature-card">
            <div className="feature-icon-wrapper">
              {feature.icon}
              <div className="feature-icon-bg"></div>
            </div>
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-description">{feature.description}</p>
            <div className="feature-card-decoration"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
