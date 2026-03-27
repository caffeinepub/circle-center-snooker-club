# Circle Center Snooker Club

## Current State
New project — no existing application files.

## Requested Changes (Diff)

### Add
- Full premium dark-themed website for Circle Center Snooker Club
- Hero section with snooker table background, headline, and CTA buttons
- Premium Experience section with 3 feature cards
- Table booking form (date, time, duration, table selection) stored on backend
- Gallery section showing club photos
- Pricing & Membership section (Gold, Silver, Day Pass plans)
- Location & Contact section with address/phone/email/hours
- Footer with social icons, quick links
- Protected admin dashboard (login required) to view and manage bookings
- Role-based access: admin users can manage bookings, regular users can book tables

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Select `authorization` component for admin-protected dashboard
2. Generate Motoko backend with:
   - Table booking CRUD (create booking, list bookings, cancel booking)
   - Admin-only: list all bookings, update booking status
   - Pricing info storage
   - Contact info storage
3. Build frontend with:
   - Navigation with smooth scrolling
   - Hero section
   - Premium Experience cards
   - Booking form wired to backend
   - Gallery section
   - Pricing section
   - Contact section
   - Footer
   - Admin dashboard (auth-gated) showing all bookings with status management
