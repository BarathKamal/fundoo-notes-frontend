# Fundoo Notes frontend

React and Vite frontend for the [Fundoo Notes Spring Boot backend](https://github.com/BarathKamal/fundoo_notes_backend/tree/develop). The frontend was implemented against backend commit `bd8e79e` on `develop`.

## Run locally

1. Start the backend from its `develop` branch using Java 21 and Maven (`mvn spring-boot:run`). Configure MySQL, Redis, RabbitMQ, and ActiveMQ using the backend's `src/main/resources/application.properties`. Its default HTTP port is 8081.
2. In this frontend repository, use Node.js 22.12 or newer and run:

   ```sh
   npm ci
   npm run dev
   ```

3. Open the local URL Vite prints. Vite forwards `/api` to `http://localhost:8081`. If your backend runs elsewhere, copy `.env.example` to `.env.local`, change `FUNDOO_BACKEND_URL`, and restart Vite.

Use `npm run build` to build into `dist/` and `npm run preview` to preview it locally. If serving the build through another web server, forward `/api` to Spring Boot and serve `index.html` for frontend routes such as `/notes/archive`.

## Use case branches

| Branch | Use case |
| --- | --- |
| `feature/uc01_project_setup` | React, Vite, routing, and a shared API client |
| `feature/uc02_registration` | Account registration |
| `feature/uc03_login_logout` | Sign-in, sign-out, and protected notes routes |
| `feature/uc04_password_reset` | OTP request and password reset |
| `feature/uc05_notes_dashboard` | Fetch and display active notes |
| `feature/uc06_create_edit_notes` | Create and edit notes |
| `feature/uc07_pin_notes` | Pin and unpin notes |
| `feature/uc08_archive_notes` | Archive and unarchive notes |
| `feature/uc09_trash_restore_notes` | Move notes to Trash and restore them |
| `feature/uc10_delete_notes_permanently` | Confirm and permanently delete a note |
| `feature/uc11_search_notes` | Search titles and descriptions within the current view |
| `feature/uc12_responsive_ui` | Desktop and mobile styling, plus fixes from browser verification |

`develop` contains all 12 use cases. Each feature branch keeps the cumulative state of the project at that milestone.

## Backend behavior

- Sign-in and protected API requests use the backend's JWT. The frontend keeps the token in browser session storage so the tab can reload while signed in.
- Notes, Archive, and Trash are filtered from the same server response. Restoring an archived note from Trash brings it back to Archive.
- The password-reset forms use both backend endpoints. This backend revision generates and caches an OTP but has no user-facing mechanism to deliver it. Real password recovery requires OTP delivery on the backend.
- Labels, reminders, and attachments require backend endpoints beyond this revision.
