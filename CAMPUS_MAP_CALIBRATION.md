# CampusPulse campus map calibration

## How the map was aligned

The five annotated Google Maps screenshots supplied by the user were used to associate the visible buildings and facilities with the labels Wing A, Wing B (NCER), Wing C / Library, canteen, basketball court, workshop and hostel. The map's campus centre is set to `[18.73030, 73.66485]` so the main gate-to-hostel campus extent fits in the initial view.

A published 2024 NMVPM campus-mapping study supplies point coordinates for the main gate, NCER college/security cabin, NMIET ground/security cabin, server room, gym, workshop, hostels, cafe, stationery, post office, nearby school and temple. NMIET's official Sports Activities PDF includes a GPS Map Camera coordinate for the basketball court at `18.72856, 73.664936`.

## Location confidence

| CampusPulse place | Latitude | Longitude | Basis / confidence |
|---|---:|---:|---|
| Main Campus Entrance | 18.73266667 | 73.66377778 | Campus-mapping study point; entrance itself should be confirmed on site |
| NCER Entrance / Security Cabin | 18.73084100 | 73.66426050 | Campus-mapping study point |
| Wing B — NCER (shared use) | 18.73086111 | 73.66380556 | NCER College point from study; Wing B name follows user annotation |
| Wing C — Central Library & Classrooms | 18.73017000 | 73.66420000 | Approximate anchor inferred between study reference points and user annotation; not a surveyed door coordinate |
| Wing A — NMIET Main Engineering Block | 18.72906000 | 73.66469000 | NMIET Server Room point from study used as a building anchor; Wing A association follows user annotation |
| NMIET Entrance / Security Cabin | 18.72959760 | 73.66429130 | Campus-mapping study point |
| NMIET Ground | 18.73022222 | 73.66400000 | Campus-mapping study point |
| Basketball Court | 18.72856000 | 73.66493600 | GPS Map Camera coordinate shown in NMIET's official sports-activities PDF |
| NMIET Workshop | 18.72870000 | 73.66521000 | Campus-mapping study point; entrance not surveyed |
| Boys Hostel | 18.72815000 | 73.66447000 | Campus-mapping study point |
| Girls Hostel | 18.72800000 | 73.66480000 | Campus-mapping study point |
| New Boys Hostel | 18.72793000 | 73.66447000 | Campus-mapping study point |
| Hostel Mess | 18.72794000 | 73.66474000 | Campus-mapping study point |
| Campus Canteen / Café | 18.73000000 | 73.66450000 | Café point from campus-mapping study; label follows user's canteen annotation |
| Stationery Shop | 18.73016667 | 73.66444444 | Campus-mapping study point |
| Campus Garden Control Room | 18.73102778 | 73.66425000 | Campus-mapping study point |
| NCER Workshop | 18.72834000 | 73.66281000 | Campus-mapping study point |
| NMIET Gym | 18.72934000 | 73.66344000 | Campus-mapping study point |
| Navin Samarth Vidyalaya | 18.72952000 | 73.66366000 | Campus-mapping study point |
| Vishnupuri Post Office | 18.72861000 | 73.66383000 | Campus-mapping study point |
| Paisa Fund Primary School | 18.72866000 | 73.66373000 | Campus-mapping study point |
| Lord Shiva Temple | 18.72811000 | 73.66411000 | Campus-mapping study point |
| Latis Society Main Park & Amphitheatre | 18.73028750 | 73.66639063 | Google Maps short Plus Code PMJ8+4H6 expanded near the campus reference point; outside campus and unverified |
| Kohinoor Latis | 18.72963750 | 73.66589063 | Google Maps short Plus Code PMH8+V92 expanded near the campus reference point; outside campus and unverified |
| Swimming Pool — Latis | 18.72906250 | 73.66692188 | Google Maps short Plus Code PMH8+JQF expanded near the campus reference point; outside campus and unverified |

## Important accuracy limitation

The campus-mapping study publishes point coordinates, not surveyed building footprints or pedestrian door locations. Wing A is associated with the listed NMIET Server Room point and Wing B with the NCER College point. Nearby Latis locations are outside campus; their pins are decoded from public Google Maps short Plus Codes and remain approximate until visually checked against live satellite imagery. Wing C / Library is interpolated from the user-annotated layout and nearby campus references. These three wing pins are therefore marked unverified in the UI. The basketball court GPS point comes directly from NMIET's official sports-activities PDF and is the only pin marked verified in this build.

Do not treat straight-line preview segments as walkable paths. The navigator's external Google Maps link requests walking directions for the selected endpoints. Exact indoor paths, building outlines and door-level entrances still require an on-site survey or Google Maps pin confirmation.

## Navigator features

- Search by wing, facility, hostel, service or nearby landmark.
- Filter by NMIET, NCER, Shared and facility type.
- Quick destinations for the main gate, both college entrances, all three wings, canteen, ground, basketball court, both workshops, gym, stationery, hostel blocks and hostel mess. The full directory also includes nearby schools, post office, temple, Latis Society park, Kohinoor Latis and its swimming pool.
- Select any listed location as the route origin or destination from grouped selectors, set a start/destination directly from a directory card, swap endpoints, view direct distance and open external walking directions.
- Migrate old saved v2/v3/v4 map pins to the new v5 campus directory while retaining administrator-created custom locations from prior versions.
