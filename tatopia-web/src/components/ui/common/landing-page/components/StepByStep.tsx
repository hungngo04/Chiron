import React, { useEffect, useRef } from "react";
import "./styles/StepByStep.css";

const steps = [
  {
    number: "01",
    title: "Upload Materials",
    description: "Professor uploads class materials to create a knowledge base",
    video_src: "/videos/Upload Knowledge Demo Video - Step 1.mp4",
  },
  {
    number: "02",
    title: "Create Expert TA",
    description: "Professor designs a teaching assistant with specific abilities",
    video_src: "/videos/Create expert agents - Step 2.mp4",
  },
  {
    number: "03",
    title: "Share with Students",
    description: "The professor assigns the created TAs to share with students",
    video_src: "/videos/Select added agents - Step 3.mp4",
  },
  {
    number: "04",
    title: "Instant Assistance",
    description: "Students ask questions and receive answers with highlighted sources",
    video_src: "/videos/Step 4.mp4",
  },
];

interface StepByStepProps {
  stepOneRef: React.RefObject<HTMLDivElement | null>;
}

export const StepByStep: React.FC<StepByStepProps> = ({ stepOneRef }) => {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            video.play();
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.5 }
    );

    videoRefs.current.forEach((video) => {
      if (video) observer.observe(video);
    });

    return () => {
      videoRefs.current.forEach((video) => {
        if (video) observer.unobserve(video);
      });
    };
  }, []);

  return (
    <div className="steps-section" id="how-it-works">
      {steps.map((step, index) => (
        <div
          key={index}
          className={`step-item ${index % 2 === 0 ? 'step-left' : 'step-right'}`}
          ref={index === 0 ? stepOneRef : undefined}
        >
          <div className="step-content">
            <div className="step-number">{step.number}</div>
            <h3 className="step-title">{step.title}</h3>
            <p className="step-description">{step.description}</p>
          </div>
          
          <div className="step-media">
            <div className="step-video-wrapper">
              <video
                ref={(el) => {
                  videoRefs.current[index] = el;
                }}
                className="step-video"
                src={step.video_src}
                loop
                muted
                playsInline
              />
            </div>
          </div>
          
          {index < steps.length - 1 && (
            <div className="step-connector"></div>
          )}
        </div>
      ))}
    </div>
  );
};

export default StepByStep;
