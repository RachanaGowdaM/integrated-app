# Integration Plan: Job Tracker + Placement Prep + Resume Builder

## Goal
Integrate the standalone "Placement Prep" and "Resume Builder" modules into the main "Job Notification Tracker" application, creating a unified experience with a single sidebar and non-conflicting routing.

## User Review Required
> [!IMPORTANT]
> - **Placement Prep Routing**: I will change Placement Prep routes from `#/dashboard` to `#/placement/dashboard` to avoid conflict with the main Job Tracker dashboard.
> - **CSS Namespacing**: I will rename generic classes in Placement Prep (e.g., `.card` -> `.pp-card`, `.btn` -> `.pp-btn`) to prevent style bleeding.

## Proposed Changes

### Placement Prep Module (`placement-prep/`)
#### [MODIFY] [app.js](file:///c:/Users/Rachana%20M/OneDrive/Desktop/kodnest/placement-prep/app.js)
- Wrap in `window.PlacementApp`.
- Remove global `hashchange` listener.
- Export `init(container)` and `handleRoute(subRoute)` functions.
- Update internal route definitions to align with `placement/` prefix or handle relative routing.
- Update class names to match new CSS prefixes.

#### [MODIFY] [styles.css](file:///c:/Users/Rachana%20M/OneDrive/Desktop/kodnest/placement-prep/styles.css)
- Rename generic classes:
    - `.card` -> `.pp-card`
    - `.btn` -> `.pp-btn`
    - `.sidebar` -> `.pp-sidebar`
    - etc.

### Main Application
#### [MODIFY] [js/router.js](file:///c:/Users/Rachana%20M/OneDrive/Desktop/kodnest/js/router.js)
- Add route handler for `placement/*`.
- Dispatch to `PlacementApp.route()` when a `placement/*` hash is detected.

#### [MODIFY] [index.html](file:///c:/Users/Rachana%20M/OneDrive/Desktop/kodnest/index.html)
- Add sidebar links for "Placement Prep" and "Resume" (if not already distinct enough).
- Include `placement-prep/styles.css` (renamed/updated).
- Include `placement-prep/app.js`.

## Verification Plan

### Manual Verification
- **Job Tracker**: Verify Dashboard, Saved, Settings still work at `#/dashboard` etc.
- **Placement Prep**: Click "Placement Prep" in nav. Verify it loads at `#/placement/dashboard`.
    - Check sub-pages: Analysis, History, Results.
    - Check if styles look correct (not broken by renaming).
- **Resume Builder**: Click "Resume Builder" in nav. Verify it loads at `#/resume` or `#/rb/01-problem`.

### Automated Verification
- I will run a script to check that all 3 global apps (`JobApp`, `PlacementApp`, `ResumeApp`/`RBApp`) are present on `window`.
