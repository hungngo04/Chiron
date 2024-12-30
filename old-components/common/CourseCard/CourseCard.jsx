import "./CourseCard.css";
import { ReactComponent as HumanIcon } from "../../assets/icons/human-icon.svg";
import { ReactComponent as CalendarIcon } from "../../assets/icons/calendar-icon.svg";
import { ReactComponent as TimeIcon } from "../../assets/icons/time-icon.svg";
import { ReactComponent as LocationIcon } from "../../assets/icons/location-icon.svg";
import { CardColors } from "../../../styles/templates";

function CourseCard({ cardColor = CardColors.LIGHT_BLUE }) {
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
}

export default CourseCard;
