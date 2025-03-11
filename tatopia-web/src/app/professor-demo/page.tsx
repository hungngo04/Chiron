"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle, BookOpen, Clock, BrainCircuit } from "lucide-react";
import styles from "./page.module.css";

export default function ProfessorDemo() {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;
          if (entry.isIntersecting) {
            video.play().catch(error => console.log("Autoplay prevented:", error));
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
    <div className={styles.container}>
      {/* Vector Shapes */}
      <div className={styles.shape1}></div>
      <div className={styles.shape2}></div>
      <div className={styles.shape3}></div>
      
      {/* Back Navigation */}
      <div className={styles.backNav}>
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </Link>
      </div>

      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>
          <BrainCircuit size={16} />
          <span>For Professors</span>
        </div>
        <h1 className={styles.heroTitle}>
          Transform Your Teaching <span>With Chiron AI</span>
        </h1>
        <p className={styles.heroDescription}>
          Create personalized teaching assistants that handle student questions 24/7,
          giving you more time to focus on what matters most.
        </p>

        <div className={styles.heroStats}>
          <div className={styles.stat}>
            <span className={styles.statNumber}>70%</span>
            <span className={styles.statLabel}>Reduced Repetitive Questions</span>
          </div>
          
          <div className={styles.statDivider}></div>
          
          <div className={styles.stat}>
            <span className={styles.statNumber}>24/7</span>
            <span className={styles.statLabel}>Student Support</span>
          </div>
          
          <div className={styles.statDivider}></div>
          
          <div className={styles.stat}>
            <span className={styles.statNumber}>100%</span>
            <span className={styles.statLabel}>Based on Your Materials</span>
          </div>
        </div>
      </section>

      {/* Key Benefits Section */}
      <section className={styles.benefits}>
        <h2 className={styles.sectionTitle}>
          <span className={styles.titleBg}></span>
          Why Professors Love Chiron
        </h2>
        
        <div className={styles.benefitsGrid}>
          <div className={styles.benefitCard}>
            <div className={styles.benefitIcon}>
              <Clock />
            </div>
            <h3>Save Precious Time</h3>
            <p>Eliminate repetitive questions and let Chiron handle routine inquiries, giving you more time for impactful teaching.</p>
          </div>
          
          <div className={styles.benefitCard}>
            <div className={styles.benefitIcon}>
              <BookOpen />
            </div>
            <h3>Custom Knowledge Base</h3>
            <p>Upload your own course materials, lecture notes, and resources to create a TA that teaches exactly as you would.</p>
          </div>
          
          <div className={styles.benefitCard}>
            <div className={styles.benefitIcon}>
              <CheckCircle />
            </div>
            <h3>Precise Control</h3>
            <p>Maintain complete control over what your TA knows and how it responds to ensure accuracy and consistency.</p>
          </div>
        </div>
      </section>

      {/* Demo Video Section */}
      {/* <section className={styles.demoSection}>
        <h2 className={styles.sectionTitle}>
          <span className={styles.titleBg}></span>
          See Chiron in Action
        </h2>
        
        <div className={styles.videoContainer}>
          <div className={styles.videoWrapper}>
            <video 
              ref={(el) => { videoRefs.current[0] = el; }}
              className={styles.video}
              src="/videos/Upload Knowledge Demo Video - Step 1.mp4"
              loop
              muted
              playsInline
            />
            <div className={styles.videoOverlay}>
              <h3>Step 1: Upload Your Course Materials</h3>
              <p>Easily import lecture notes, readings, and syllabus to build your TA's knowledge base.</p>
            </div>
          </div>
        </div>
      </section> */}

      {/* How It Works Section */}
      <section className={styles.workflow}>
        <h2 className={styles.sectionTitle}>
          <span className={styles.titleBg}></span>
          See Chiron in Action
        </h2>
        
        <div className={styles.steps}>
          <div className={styles.stepItem}>
            <div className={styles.stepNumber}>01</div>
            <div className={styles.stepContent}>
              <h3>Upload Materials</h3>
              <p>Import your lecture notes, syllabus, and course resources to create your TA's knowledge base.</p>
              <div className={styles.stepMedia}>
                <video 
                  ref={(el) => { videoRefs.current[1] = el; }}
                  className={styles.stepVideo}
                  src="/videos/Upload Knowledge Demo Video - Step 1.mp4"
                  loop
                  muted
                  playsInline
                />
              </div>
            </div>
          </div>
          
          <div className={styles.stepConnector}></div>

          <div className={styles.stepItem}>
            <div className={styles.stepNumber}>02</div>
            <div className={styles.stepContent}>
              <h3>View your uploaded material</h3>
              <p>Our PDF viewer allows you to instantly verify your uploaded documents online</p>
              <div className={styles.stepMedia}>
                <video 
                  ref={(el) => { videoRefs.current[1] = el; }}
                  className={styles.stepVideo}
                  src="/videos/Upload Knowledge Demo Video - Step 1.mp4"
                  loop
                  muted
                  playsInline
                />
              </div>
            </div>
          </div>
          
          <div className={styles.stepConnector}></div>
        
          
          <div className={styles.stepItem}>
            <div className={styles.stepNumber}>03</div>
            <div className={styles.stepContent}>
              <h3>Configure Your TA</h3>
              <p>Set up how your assistant should respond, what knowledge it can access, and customize its behavior.</p>
              <div className={styles.stepMedia}>
                <video 
                  ref={(el) => { videoRefs.current[2] = el; }}
                  className={styles.stepVideo}
                  src="/videos/Create expert agents - Step 2.mp4"
                  loop
                  muted
                  playsInline
                />
              </div>
            </div>
          </div>
          
          <div className={styles.stepConnector}></div>
          
          <div className={styles.stepItem}>
            <div className={styles.stepNumber}>04</div>
            <div className={styles.stepContent}>
              <h3>Share With Students</h3>
              <p>Provide access to your students and let Chiron handle their questions 24/7.</p>
              <div className={styles.stepMedia}>
                <video 
                  ref={(el) => { videoRefs.current[3] = el; }}
                  className={styles.stepVideo}
                  src="/videos/Select added agents - Step 3.mp4"
                  loop
                  muted
                  playsInline
                />
              </div>
            </div>
          </div>

          <div className={styles.stepItem}>
            <div className={styles.stepNumber}>05</div>
            <div className={styles.stepContent}>
              <h3>Class Analysis</h3>
              <p>Access comprehensive student activity reports while maintaining privacy and confidentiality</p>
              <div className={styles.stepMedia}>
                <video 
                  ref={(el) => { videoRefs.current[3] = el; }}
                  className={styles.stepVideo}
                  src="/videos/Select added agents - Step 3.mp4"
                  loop
                  muted
                  playsInline
                />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.cta}>
        <h2 className={styles.ctaTitle}>Interested?</h2>
        <p className={styles.ctaDescription}>
          Join us to provide better support for your students
        </p>
        <div className={styles.ctaButtons}>
          <a href="https://forms.gle/8CgER1gU6wPzrn4JA" className={styles.primaryBtn}>Request a Demo</a>
          <a href="/" className={styles.secondaryBtn}>Learn More</a>
        </div>
      </section>
    </div>
  );
}
