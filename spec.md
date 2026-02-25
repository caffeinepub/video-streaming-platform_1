# Specification

## Summary
**Goal:** Restrict video upload and delete actions to admin users only, hiding all related controls from non-admin and unauthenticated users.

**Planned changes:**
- Add a stable set of admin principals to the backend; the canister controller/deployer is automatically the first admin.
- Add an `isAdmin(principal)` query function to the backend.
- Enforce admin check in the `uploadVideo` (and related mutation) functions on the backend, returning an error for non-admins.
- Add a `useIsAdmin` hook on the frontend that queries the backend `isAdmin` function for the currently authenticated principal.
- Conditionally remove (not just hide) the drag-and-drop upload zone, file picker, URL input, upload submit button, and video delete buttons from the DOM for non-admin users.
- Non-admin and anonymous users visiting the Admin page see the video list and ad management sections in a read-only state only.

**User-visible outcome:** Admin users retain full upload and delete functionality, while non-admin and anonymous users see no upload or delete controls anywhere in the application.
