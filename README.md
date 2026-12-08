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
- **Campus Navigator:** Large interactive satellite/street map, searchable and filterable campus directory, selected-place details, saved locations, issue overlays, 2D/3D views, direct-distance route previews, and external pedestrian directions.
- **Campus Life:** Campus notices, sample event listings with calendar export, and a searchable campus facilities directory.
- **Lost & Found:** Create and update lost/found posts, filter listings, and add optional collection notes.
- **Saved Places:** Bookmark frequently visited campus facilities and open them directly on the map.
- **Global Search:** Search across campus locations, notices, tickets, example events, and lost/found listings.
- **Admin Dashboard:** Manage complaints, update ticket status, add locations, and publish campus notices.
- **Analytics:** View issue statistics and category-wise information.
- **Map-led Home Dashboard:** A redesigned campus overview with popular destinations, saved places, campus notices, upcoming sample events, and quick service actions.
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

- The current prototype uses browser Local Storage for issue reports, notices, saved places, theme preferences, and lost/found posts.
- Local Storage data stays in the current browser and is not automatically synchronized between different devices or students. A cloud backend is required for shared live posts and updates.
- Campus event cards are illustrative sample data until organisers provide confirmed event details.
- The priority system uses rule-based scoring rather than a trained AI model.
- Only institute/facility locations supported by published coordinates are preloaded as verified. Wing A, Wing B, Wing C, library entrance, gate, ground and canteen pins still need exact on-site confirmation.
- The dashed route preview is straight-line distance; the Google Maps link opens pedestrian routing.
- 3D building extrusion depends on building footprints being present in the vector map tiles. If those are missing, the 3D view falls back to tilted satellite imagery without claiming that buildings are 3D models.

## 8. Campus Map Calibration

The initial campus reference uses the NMIET position published by the IEEE Robotics & Automation Society student branch (18.72830 N, 73.66466 E). The hostel, workshop/laboratory and gymnasium/sports markers use GPS positions published in NMIET documentation. These positions are reference points, not surveyed building outlines.

- Institute locator: https://www.ieee-ras.org/ras_chapters/60245221-nutan-maharashtra-institute-of-engg-and-tech/
- Hostel GPS reference: https://www.nmiet.edu.in/NAAC/CR-7/7.1/7.1.2/7.1.2.pdf
- Workshop GPS reference: https://nmiet.edu.in/NAAC/CR-4/4.1/4.1.1/02.a%20%20Classrooms%20and%20Laboratory%20Mech.pdf
- Sports/Gym GPS reference: https://nmiet.edu.in/NAAC/CR-4/4.1/4.1.1/06.%20Facilities%20for%20Sports%20Activities%20%26%20yoga%20Center.pdf

## 9. Future Improvements

- Cloud database integration.
- Shared cloud database for notices, events, lost/found posts, and reports.
- Live updates across devices and browsers.
- Verified event publishing and registration workflows.
- More advanced analytics and reporting.

---

**CampusPulse — Building Smarter Campus Ecosystems.**

## Updated Campus Navigator (December 2026)

The campus map directory has been calibrated against the five annotated Google Maps screenshots supplied for this project and published NMVPM/NMIET location references. It includes 25 searchable destinations across NMIET, NCER, shared campus spaces, hostels, workshops, sports facilities and nearby landmarks.

See [`CAMPUS_MAP_CALIBRATION.md`](./CAMPUS_MAP_CALIBRATION.md) for the coordinate register, confidence notes and known limitations. Building pins that do not have a surveyed entrance coordinate are marked approximate in the app. The route line is a straight-line preview; use the Google Maps walking-directions link for a pedestrian route.

### Run locally

```bash
npm install
npm run dev
```

For a production type-check and build:

```bash
npm run build
```


## CampusPulse v3 interface update

The home screen now puts campus discovery first, with shortcuts to the most-used destinations, saved places, campus notices, upcoming sample events, and issue services. The campus navigator is designed as the primary workspace: the map occupies the main panel while route planning, selected-place details, saved-place controls, and the searchable directory sit alongside it.

The map supports satellite and street basemaps, a 2D Leaflet view and an optional 3D MapLibre view, institution and facility filters, issue-count markers, optional issue heatmap, place bookmarking, and a selected-place detail panel. Distances shown inside the app are straight-line estimates. The walking-directions action opens Google Maps to calculate a pedestrian route.

The UI does not require student login or registration. Reports, saved places, notices and lost/found posts remain local to the current browser in this prototype.


## CampusPulse v3.1 — visible campus shortcuts and navigator enhancements

The home dashboard now includes dedicated one-click cards for Lost & Found, Notice Board, Events & Workshops, Facilities Directory, Suggestion Box, Report an Issue, and Track a Report. Each card opens the corresponding section directly instead of sending visitors into a general Campus Life page. The cards show useful counts for open lost/found listings, notices, event listings, and suggestions.

The navigator adds quick destination chips for Wing A, Wing B / NCER, the library, ground, canteen, and hostel; map-pin hover labels; more prominent route start and destination markers; and a route viewport that frames both endpoints when a destination is selected or the route is changed. A selected place can be set as either the route start or destination, or used to start an issue report. The map remains the main workspace with satellite/street layers and 2D/3D options.

The app remains open-access and does not require student login or registration. User-created posts and saved preferences are stored locally in the current browser until a shared backend is added.
