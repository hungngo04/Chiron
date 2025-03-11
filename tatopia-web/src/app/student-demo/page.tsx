"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle, BookOpen, Clock, Lightbulb, Users, BarChart } from "lucide-react";
import styles from "./page.module.css";

export default function StudentDemo() {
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
          <Lightbulb size={16} />
          <span>For Students</span>
        </div>
        <h1 className={styles.heroTitle}>
          Boost Your Learning <span>With Chiron AI</span>
        </h1>
        <p className={styles.heroDescription}>
          Get instant answers to your questions and 24/7 access to course materials - all powered by AI that knows your curriculum.
        </p>

        <div className={styles.heroStats}>
          <div className={styles.stat}>
            <span className={styles.statNumber}>90%</span>
            <span className={styles.statLabel}>Faster Homework Help</span>
          </div>
          
          <div className={styles.statDivider}></div>
          
          <div className={styles.stat}>
            <span className={styles.statNumber}>24/7</span>
            <span className={styles.statLabel}>Learning Support</span>
          </div>
          
          <div className={styles.statDivider}></div>
          
          <div className={styles.stat}>
            <span className={styles.statNumber}>100%</span>
            <span className={styles.statLabel}>Cited answers</span>
          </div>
        </div>
      </section>

      {/* Key Benefits Section */}
      <section className={styles.benefits}>
        <h2 className={styles.sectionTitle}>
          <span className={styles.titleBg}></span>
          Why Students Love Chiron
        </h2>
        
        <div className={styles.benefitsGrid}>
          <div className={styles.benefitCard}>
            <div className={styles.benefitIcon}>
              <Clock />
            </div>
            <h3>Always Available</h3>
            <p>Get immediate help at any time, day or night.</p>
          </div>
          
          <div className={styles.benefitCard}>
            <div className={styles.benefitIcon}>
              <BookOpen />
            </div>
            <h3>Course-Specific Help</h3>
            <p>Chat with an AI that knows your exact syllabus, lecture notes, and readings assigned by your professor.</p>
          </div>
          
          <div className={styles.benefitCard}>
            <div className={styles.benefitIcon}>
              <BarChart />
            </div>
            <h3>No Hallucination</h3>
            <p>Chiron only answer your questions based on your course material. If something cannot be found, we will let you know.</p>
          </div>
        </div>
      </section>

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
              <h3>Access Your Course Material</h3>
              <p>View documents organized by class and preview them instantly with our integrated PDF viewer.</p>
              <div className={styles.stepMedia}>
                <img 
                  className={styles.stepVideo}
                  src="/images/demo/pdfviewer.png"
                />
              </div>
            </div>
          </div>
          
          <div className={styles.stepConnector}></div>

          <div className={styles.stepItem}>
            <div className={styles.stepNumber}>02</div>
            <div className={styles.stepContent}>
              <h3>Ask Anything</h3>
              <p>Ask questions about lecture material, assignments, readings, or request study guidance - in your own words.</p>
              <div className={styles.stepMedia}>
                <img 
                  className={styles.stepVideo}
                  src="/images/demo/student-chat-starter.png"
                />
              </div>
            </div>
          </div>
          
          <div className={styles.stepConnector}></div>
        
          <div className={styles.stepItem}>
            <div className={styles.stepNumber}>03</div>
            <div className={styles.stepContent}>
              <h3>Get Tailored Explanations</h3>
              <p>Receive clear, concise answers with references to your course materials and highlighted sources.</p>
              <div className={styles.stepMedia}>
                <img 
                  className={styles.stepVideo}
                  src="/images/demo/student-chat.png"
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
