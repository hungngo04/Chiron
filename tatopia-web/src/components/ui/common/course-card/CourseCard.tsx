import React from "react";
import styles from "./CourseCard.module.css";
import Image from "next/image";
import { CardColors } from "../../styles/templates";

// Use absolute paths since `public` is at the root level
const HumanIcon = "/icons/human-icon.svg";
const CalendarIcon = "/icons/calendar-icon.svg";
const TimeIcon = "/icons/time-icon.svg";
const LocationIcon = "/icons/location-icon.svg";

interface CourseCardProps {
  courseName: string;
  professor: string;
  schedule?: string;
  time?: string;
  location?: string;
  cardColor?: string;
}

const CourseCard: React.FC<CourseCardProps> = ({
  courseName,
  professor,
  schedule = "TBA",
  time = "TBA",
  location = "TBA",
  cardColor = CardColors.LIGHT_BLUE,
}) => {
  return (
    <div className={styles.courseCard} style={{ backgroundColor: cardColor }}>
      <div className={styles.courseName}>
        <h4>{courseName}</h4>
      </div>
      <div className={styles.divider}>
        <hr />
      </div>
      <div className={styles.courseInformation}>
        <div className={styles.informationLine}>
          <Image
            src={HumanIcon}
            alt="Professor Icon"
            width={20}
            height={20}
            className={styles.infoIcon}
          />
          <span className={styles.textInfo}>{professor}</span>
        </div>
        <div className={styles.informationLine}>
          <Image
            src={CalendarIcon}
            alt="Schedule Icon"
            width={20}
            height={20}
            className={styles.infoIcon}
          />
          <span className={styles.textInfo}>{schedule}</span>
        </div>
        <div className={styles.informationLine}>
          <Image
            src={TimeIcon}
            alt="Time Icon"
            width={20}
            height={20}
            className={styles.infoIcon}
          />
          <span className={styles.textInfo}>{time}</span>
        </div>
        <div className={styles.informationLine}>
          <Image
            src={LocationIcon}
            alt="Location Icon"
            width={20}
            height={20}
            className={styles.infoIcon}
          />
          <span className={styles.textInfo}>{location}</span>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
