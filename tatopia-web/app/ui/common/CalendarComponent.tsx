// "use client";

// import React, { useState } from "react";
// import Calendar from "react-calendar";
// import "react-calendar/dist/Calendar.css";
// import "./CalendarComponent.css"; 

// import { GoogleLogin, googleLogout } from "@react-oauth/google";

// interface CredentialResponse {
//     credential: string;
//     clientId: string;
//   }

// const CalendarComponent: React.FC = () => {
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [events, setEvents] = useState<{ summary?: string; start?: { dateTime?: string } }[]>([]);
//   const [selectedDate, setSelectedDate] = useState<Date | null>(null);

//   const handleLoginSuccess = async (credentialResponse: CredentialResponse) => {
//     console.log("Login Success:", credentialResponse);
//     setIsLoggedIn(true);
//     const token = credentialResponse.credential;
//     await fetchCalendarEvents(token);
//   };

//   const fetchCalendarEvents = async (accessToken: string) => {
//     try {
//       const response = await fetch(
//         "https://www.googleapis.com/calendar/v3/calendars/primary/events",
//         {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         }
//       );
//       const data = await response.json();
//       setEvents(data.items || []);
//     } catch (error) {
//       console.error("Error fetching calendar events:", error);
//     }
//   };

//   const handleDateChange = (value: Date | Date[] | null) => {
//     if (value) {
//       if (Array.isArray(value)) {
//         setSelectedDate(value[0]);
//         console.log("Selected Date:", value[0]);
//       } else {
//         setSelectedDate(value);
//         console.log("Selected Date:", value);
//       }
//     } else {
//       console.log("No date selected");
//     }
//   };
  
//   // <Calendar onChange={(value: Date | Date[]) => handleDateChange(value)} value={selectedDate} />

//   const handleLogout = () => {
//     googleLogout();
//     setIsLoggedIn(false);
//     setEvents([]);
//     setSelectedDate(null);
//     console.log("Logged out");
//   };

//   return (
//     <div className="calendar-container">
//       {!isLoggedIn ? (
//         <GoogleLogin
//           onSuccess={handleLoginSuccess}
//           onError={() => console.log("Login Failed")}
//         />
//       ) : (
//         <>
//           <button onClick={handleLogout} className="logout-button">
//             Logout
//           </button>
//           <Calendar onChange={handleDateChange} value={selectedDate} />
//           <div className="event-list">
//             <h3>Events:</h3>
//             {events.length > 0 ? (
//               <ul>
//                 {events.map((event, index) => (
//                   <li key={index}>
//                     <strong>{event.summary || "No Title"}</strong> -{" "}
//                     {event.start?.dateTime
//                       ? new Date(event.start.dateTime).toLocaleString()
//                       : "All Day Event"}
//                   </li>
//                 ))}
//               </ul>
//             ) : (
//               <p>No events found for this date.</p>
//             )}
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// export default CalendarComponent;
