<img width="1897" height="957" alt="Screenshot 2026-12-08 121914" src="https://github.com/user-attachments/assets/861e3ed5-332b-4e07-a447-136b9c2a0dc1" />
<img width="1902" height="947" alt="Screenshot 2026-12-08 121815" src="https://github.com/user-attachments/assets/cda926ca-d2ec-4f28-89cb-9804bd5a037d" />
<img width="1917" height="977" alt="Screenshot 2026-12-08 121524" src="https://github.com/user-attachments/assets/d718ad23-05bc-4fd2-a543-920a7ddfaf9f" />
# CampusPulse
### Smart Campus Management Platform for NMIET & NCER

**Your campus, in one place.**

CampusPulse is a smart campus management platform designed for the NMIET and NCER communities at Samarth Vidya Sankul. It brings campus navigation, issue reporting, campus updates, lost and found, and administrative tools together in one accessible interface.

**Live Demo:** https://campuspulse-5hnv50a67-viddyesh.vercel.app/  
**GitHub Repository:** https://github.com/rajputviddyesh-creator/campuspulse-next

---

## 1. Problem Statement

Campus environments involve many day-to-day activities and operational challenges. Students may struggle to locate facilities, report maintenance problems, follow complaint progress, find campus announcements, or access important campus information.

When these activities are scattered across different channels, communication and issue tracking become less convenient.

CampusPulse addresses this problem by providing a centralized digital platform for campus information, navigation, communication, and issue management.

## 2. Our Solution

CampusPulse provides a unified interface where students can explore campus facilities, report problems, track issue status, access campus notices, and find useful information.

It also provides administrative features to manage reported issues, update their status, publish notices, and maintain campus information.

The platform is designed around the needs of both NMIET and NCER.

## 3. Key Features

### Campus Navigator
- Interactive campus map with satellite and street views.
- Searchable campus directory and facility details.
- Navigation between selected campus locations.
- Saved places for frequently visited destinations.
- 2D and 3D map views.
- External pedestrian directions.

### Issue Reporting and Tracking
- Submit campus-related complaints.
- Categorize reported issues.
- Smart priority scoring based on issue severity and other factors.
- Track complaint status and updates.
- Administrative complaint management.

### Campus Life
- Campus notices and announcements.
- Sample campus event listings.
- Calendar export for events.
- Searchable campus facilities directory.

### Lost and Found
- Create and update lost or found listings.
- Filter listings to find relevant posts.
- Add optional collection notes.

### Admin Dashboard and Analytics
- Manage complaints and update ticket statuses.
- Add and manage campus locations.
- Publish campus notices.
- View issue statistics and category-wise information.

### Map-Led Home Dashboard
- Overview of campus facilities.
- Popular destinations and saved places.
- Campus notices and upcoming sample events.
- Quick access to useful campus services.

---

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Type-safe development |
| Vite | Development and build tooling |
| Tailwind CSS | Styling and responsive layouts |
| Leaflet | Interactive mapping |
| MapLibre GL JS | Map visualization |
| Lucide React | Interface icons |
| Recharts | Data visualization |
| Browser Local Storage | Local data persistence |

## 5. Hackathon Evaluation Alignment

### Code Quality
- Component-based React architecture.
- TypeScript for improved type safety.
- Reusable interface components.
- Organized separation of components, libraries, and application logic.

### Security
- No API keys or secret credentials should be exposed in the public repository.
- Sensitive configuration should be handled through environment variables where required.
- Administrative actions should be restricted appropriately before production use.

### Efficiency
- Vite provides a fast development and build workflow.
- Reusable components reduce duplicated interface code.
- Search and filtering help users find information quickly.
- Campus information is organized into dedicated sections.

### Testing
- The application should be checked across its major user flows, including navigation, issue reporting, ticket management, notices, and lost and found.
- Production builds should be verified before deployment.
- Responsive layouts and error states should be checked on different screen sizes.

### Accessibility
- Clear navigation and readable interface elements.
- Consistent visual hierarchy.
- Recognizable icons and labels.
- Responsive layouts for different screen sizes.

### Problem Statement Alignment
CampusPulse directly addresses campus management challenges through centralized navigation, issue reporting, complaint tracking, announcements, lost and found, and administrative management.

---

## 6. How to Run the Project Locally

### Prerequisites
- Node.js and npm installed.
- Git installed (optional, for cloning).

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/rajputviddyesh-creator/campuspulse-next.git
   ```

2. Navigate into the project directory:

   ```bash
   cd campuspulse-next
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

### Production Build

```bash
npm run build
```

---

## 7. Project Structure

```text
campuspulse-next/
├── public/
├── src/
│   ├── components/
│   ├── lib/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## 8. Project Scope and Limitations

CampusPulse is a hackathon prototype demonstrating how campus services can be brought into one platform.

- Some campus events and notices are sample data.
- Browser Local Storage is used for local data persistence.
- A centralized production backend, multi-user synchronization, and verified role-based authentication would be needed for a full institutional deployment.
- Campus map positions are intended for navigation assistance and may require on-site verification for precise directions.

## 9. Future Improvements

- Backend integration and centralized database.
- Secure student and administrator authentication.
- Real-time complaint notifications and status updates.
- Official campus event and notice integration.
- Verified campus location data.
- Improved accessibility and automated testing.
- Mobile application support.

## 10. Team and Acknowledgement

**Project:** CampusPulse  
**Institutions:** NMIET and NCER  
**Location:** Samarth Vidya Sankul, Vishnupuri, Talegaon Dabhade, Pune, Maharashtra, India.

Built as a hackathon project to explore practical digital solutions for smarter campus management.

---
<img width="1917" height="965" alt="Screenshot 2026-12-08 121546" src="https://github.com/user-attachments/assets/d3581bce-52d9-492b-ab72-c7f809d131ac" />

**CampusPulse — Your campus, in one place.**
