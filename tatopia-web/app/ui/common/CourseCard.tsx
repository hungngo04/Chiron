import React from "react";
import "./CourseCard.css";
import HumanIcon from "../../../public/human-icon.svg";
import CalendarIcon from "../../../public/calendar-icon.svg";
import TimeIcon from "../../../public/time-icon.svg";
import LocationIcon from "../../../public/location-icon.svg";
import { CardColors } from "../styles/templates";

interface CourseCardProps {
  cardColor?: string; // Define the type of cardColor, assuming it is a string.
}

const CourseCard: React.FC<CourseCardProps> = ({
  cardColor = CardColors.LIGHT_BLUE,
}) => {
  return (
    <div className="course-card" style={{ backgroundColor: cardColor }}>
      <div className="course-name">
        <h4>Graphic Fundamentals - ART101</h4>
      </div>
      <div className="divider">
        <hr />
      </div>
      <div className="course-information">
        <div className="information-line">
          <div className="info-icon">
            <HumanIcon />
          </div>
          <div className="text-info">Dr. Smith</div>
        </div>
        <div className="information-line">
          <div className="info-icon">
            <CalendarIcon />
          </div>
          <div className="text-info">Monday & Wednesday</div>
        </div>
        <div className="information-line">
          <div className="info-icon">
            <TimeIcon />
          </div>
          <div className="text-info">9:00 AM - 10:30 AM</div>
        </div>
        <div className="information-line">
          <div className="info-icon">
            <LocationIcon />
          </div>
          <div className="text-info">Design Studio A</div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
