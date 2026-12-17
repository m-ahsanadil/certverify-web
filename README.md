# CertVerify — Frontend

Web app for CertVerify, a certificate verification system.

Fake certificates are easy to make and hard to spot. CertVerify lets an
institute publish its certificates in one place, so employers, students and
anyone else can check whether a certificate is real and still valid — by
scanning its QR code or entering its serial number.

This repository holds the web app. It talks to the CertVerify backend API
(companion repository `certverify-backend`).

## Features

- **Admin dashboard** (`/`): sign in, then add, view, edit and delete
  certificates. A new certificate gets a free 6-digit serial from the API.
  Search by name or serial and filter by course type (inspection or
  training) and by validity (valid or expired).
- **QR code**: viewing a certificate shows a QR code that links to the
  public verify page for that serial; "Download QR" saves it as a PNG.
- **Public verify page** (`/user`): anyone can enter a name and serial
  number to check a certificate, and sees whether it is valid or expired.
  Opening `/user?serial=<serial>` (the QR code link) fills in the form and
  verifies automatically.

## Tech stack

- React 19, Vite 7
- qrcode for QR code images
- ESLint 9
- Deploy config for Vercel (`vercel.json`, single-page app rewrite)

## Setup

Requirements: Node.js 20.19 or newer, and a running CertVerify backend.

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create your environment file and adjust the values if needed:

   ```bash
   cp .env.example .env
   ```

   | Variable            | Purpose                                         |
   | ------------------- | ----------------------------------------------- |
   | `VITE_API_BASE_URL` | Base URL of the backend API (ends in `/api`)    |
   | `VITE_APP_URL`      | Public URL of this app, used in QR code links   |

   Without a `.env` file the app uses `http://localhost:5000/api` for the
   API and the current browser origin for QR links.

3. Start the dev server:

   ```bash
   npm run dev
   ```

Other scripts: `npm run build` (production build into `dist/`),
`npm run preview` and `npm run lint`.

## Live demo and related code

- Live app: https://certverify-web.vercel.app
- Backend API: https://github.com/m-ahsanadil/certverify-api

## Credits

Built by Ahsan Adil, with contributions from students I led and mentored.
