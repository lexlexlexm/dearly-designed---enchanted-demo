# The Enchanted | Wedding Website Demo

An interactive, fully customized wedding website showcasing the Bespoke Collection. This portfolio demonstration features the fictional wedding of Amelia and Julian and is inspired by a romantic, celestial garden aesthetic.

## Features

- Animated envelope opening with reseal functionality
- Responsive desktop and mobile layouts
- Cinematic wedding introduction
- Interactive, museum-inspired photo gallery
- Animated butterflies and fairy lights
- Live wedding countdown
- Wedding timeline and dress code
- Wedding party profiles
- Travel information and FAQs
- Newspaper-style interactive RSVP
- Guest name lookup with typo tolerance
- Household RSVP management
- Returning guest RSVP editing
- Add to Calendar functionality
- Sample registry
- Interactive administration dashboard
- Downloadable invitation QR code

## Demo Administration

The administration dashboard includes 70 fictional guests with prepopulated RSVP responses and dietary requirements.

### Demo Credentials

| Field | Value |
|---|---|
| Email | demo@example.com |
| Password | WeddingDemo2027! |

### Initial Guest Statistics

| Status | Count |
|---|---:|
| Invited | 70 |
| Attending | 50 |
| Declined | 6 |
| Awaiting response | 14 |
| Response rate | 80% |

### Example Guest Lookup

- Emma Rose — returning guest with an existing RSVP
- Penelope Miles — guest awaiting a response

### Administration Features

- Interactive RSVP analytics
- Guest search and filtering
- Add, edit and remove guests
- Modify and reset individual RSVPs
- CSV guest list import and export
- Dietary requirements and catering reports
- Website content editor
- Downloadable invitation QR code
- Reset demo data

## Demo Data and Authentication

This website is a standalone demonstration and does not require an external database or backend service.

Guest information and website content changes are stored locally in the visitor's browser using localStorage.

The administration login is simulated for demonstration purposes and is not intended to provide production-level authentication.

Visitors can reset the demonstration to restore the original guest list and website content.

## Project Structure

    public/
    ├── admin/
    ├── frames/
    ├── gallery/
    ├── invitation/
    ├── media/
    ├── registry/
    ├── admin.js
    ├── admin-dashboard.css
    ├── content.json
    ├── demo-data.js
    ├── demo-qr.js
    ├── garden.js
    ├── index.html
    ├── invitation.css
    ├── invitation.js
    ├── museum-gallery.json
    ├── style.css
    └── wedding.js

    scripts/
    └── build.mjs

    tests/
    └── demo.test.mjs

## Deployment — Cloudflare Pages

This project is designed for static deployment through Cloudflare Pages.

### Build Configuration

| Setting | Value |
|---|---|
| Framework preset | None |
| Production branch | main |
| Build command | npm run build |
| Build output directory | dist |
| Root directory | Default |
| Environment variables | Not required |
| Database bindings | Not required |

The build command copies the public directory into the dist directory.

### Local Development

Run the build:

    npm run build

Serve the generated files locally:

    python -m http.server 8080 --directory dist

Open http://localhost:8080 in your browser.

### Testing

Run the automated demo functionality tests:

    npm test

## Customization

| File | Purpose |
|---|---|
| content.json | Wedding details, biographies and general content |
| demo-data.js | Sample guest list, credentials and simulated backend |
| museum-gallery.json | Gallery photographs and layout information |
| style.css | Main website styling |
| invitation.css | Envelope animation and newspaper invitation styling |
| admin-dashboard.css | Administration dashboard styling |
| media/ | Wedding party photographs and supporting imagery |
| gallery/ | Engagement photographs |
| invitation/ | Digital invitation artwork |

## Privacy and Demonstration Limitations

All names, guest records, wedding details and couple photographs
are fictional or illustrative.

This demonstration does not collect or transmit real RSVP submissions.
Changes are stored on the visitor's device and do not synchronize
across browsers or devices.

File uploads, production authentication and external database
connections are intentionally disabled.

The example registry does not process purchases, and no commercial
soundtrack is included.

## Portfolio

The Enchanted is an example of a completely customized wedding website,
showcasing interactive digital invitations, personalized visual
storytelling and comprehensive wedding guest management.
