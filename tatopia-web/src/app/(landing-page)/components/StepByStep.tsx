import React, { useEffect, useRef } from "react";
import "./styles/StepByStep.css";

const steps = [
  {
    title: "Step 1",
    description: "Professor uploads class materials",
    video_src: "/videos/Upload Knowledge Demo Video - Step 1.mp4",
  },
  {
    title: "Step 2",
    description: "Professor creates expert TA with specific abilities",
    video_src: "/videos/Create expert agents - Step 2.mp4",
  },
  {
    title: "Step 3",
    description: "The professor assigns created TAs to share it with students",
    video_src: "/videos/Select added agents - Step 3.mov",
  },
  {
    title: "Step 4",
    description:
      "The student asks a question, and—bam!—an answer with highlighted sources magically appears!",
    video_src: "/videos/Step 4.mov",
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
      { threshold: 0.7 } // Adjust this value to control when the video should start/stop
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
    <div className="features-container-step">
      {steps.map((step, index) => (
        <div
          key={index}
          className="feature-card-step"
          ref={index === 0 ? stepOneRef : undefined}
        >
          <h3 className="feature-title-step">{step.title}</h3>
          <p className="feature-description-step">{step.description}</p>
          <div className="video-step">
            <video
              ref={(el) => {
                videoRefs.current[index] = el;
              }}
              src={step.video_src}
              loop
              muted
              playsInline
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default StepByStep;
