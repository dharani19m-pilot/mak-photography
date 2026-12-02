MAK Photography admin authentication frontend update

Copy these files into your existing frontend/admin folder, preserving paths:
- login.html
- index.html (updated dashboard)
- js/auth.js (new)
- js/login.js (new)
- js/admin.js (updated)
- css/admin.css (updated)

The API base URL in js/auth.js is currently http://localhost:8080/api.
Update it when the backend is deployed.

This update protects the dashboard page with a sessionStorage-held JWT and
sends Bearer authorization for the dashboard's protected photo-count requests.
It does not yet update galleries.html, upload.html, or photo-library.html.
Those pages need the shared auth.js guard and authorized fetch calls before
the complete admin frontend is ready.

For production, serve the site over HTTPS, avoid unsafe inline scripts by
moving the guard into a separate script, implement a strong Content Security
Policy, and consider a same-site HttpOnly Secure cookie architecture to
reduce exposure of tokens to JavaScript.
