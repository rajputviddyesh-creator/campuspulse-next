# CampusPulse

### Smart Campus Management Platform for NMIET and NCER

## 1. Problem Statement

Campus environments often face issues such as maintenance complaints, damaged facilities, cleanliness problems, and delayed issue resolution. Students may not have a centralized and transparent way to report and track these problems.

## 2. Our Solution

CampusPulse is a smart campus management platform designed to make campus issue reporting, tracking, and administration easier. It provides a centralized interface for students and administrators to manage campus-related issues.

## 3. Key Features

- **Issue Reporting:** Students can report campus problems.
- **Smart Priority Scoring:** Assigns priority scores based on issue severity and other factors.
- **Ticket Tracking:** Track reported issues and their status.
- **Campus Map:** View campus locations and reported issues.
- **Admin Dashboard:** Manage complaints and update their status.
- **Analytics:** View issue statistics and category-wise information.
- **NMIET and NCER Support:** Designed for the two neighbouring institutions.

## 4. Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Leaflet
- Lucide React
- Local Storage

## 5. How to Run the Project

1. Install Node.js.
2. Clone or download this repository.
3. Open the project folder in a terminal.
4. Install dependencies:

   `npm install`

5. Start the development server:

   `npm run dev`

6. Open the local URL shown in the terminal.

## 6. Approach

CampusPulse uses a structured issue-reporting workflow. Reports are assigned priority scores using rule-based logic. Administrators can review tickets, update their status, and monitor issue statistics through the dashboard.

## 7. Assumptions and Limitations

- The current prototype uses browser Local Storage for data persistence.
- Data is stored locally and is not automatically synchronized between different devices.
- The priority system uses rule-based scoring rather than a trained AI model.
- Campus locations and map information should be verified against actual campus layouts.

## 8. Future Improvements

- Cloud database integration.
- Secure student and administrator authentication.
- Real-time notifications.
- Improved campus navigation.
- More advanced analytics and reporting.

---

**CampusPulse — Building Smarter Campus Ecosystems.**