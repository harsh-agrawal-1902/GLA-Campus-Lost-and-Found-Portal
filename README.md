# GLA Campus Lost & Found Portal

A responsive Campus Lost & Found Portal built for **GLA University, Mathura** that lets students report lost/found items and complete verified handovers without publishing personal contact details.

**Live Demo:** https://campus-lost-found-silk.vercel.app

## Features
- **Browse & Multi-Facet Filters:** Live keyword search with filters for Type (`Lost` / `Found`), Category (`Stationery`, `Electronics`, `ID Card`, `Books`, `Other`), and Campus Location (`Library`, `Canteen`, `AB-1`, `Hostel`, etc.).
- **AI Auto-Categorizer (Labelled Mock):** Client-side keyword engine that automatically detects the best category from the item description while reporting.
- **Image Uploads:** Stores item photos in a public Supabase Storage bucket (`item-photos`) linked to the database.
- **Privacy-First Claim Verification:** Claimants submit a hidden `private_proof`, which stays masked (`••••••`) in the public **My Claims** view to prevent fraudulent claims.
- **Campus Help-Desk Staff Mode:** Passcode-protected staff view to inspect full claim proofs and click **Approve & Handover**, atomically updating claim status to `Approved` and item status to `Handed Over`.

## Tech Stack
- **Frontend:** React (Vite), Tailwind CSS
- **Backend & Storage:** Supabase (PostgreSQL, Storage, RLS Policies)
- **Deployment:** Vercel

## Local Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/harsh-agrawal-1902/GLA-Campus-Lost-and-Found-Portal.git
   cd GLA-Campus-Lost-and-Found-Portal
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
