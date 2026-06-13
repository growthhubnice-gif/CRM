# Elite CRM

Modern CRM built with Next.js App Router and Supabase.

## Features

- Login and logout attendance timestamping
- Dashboard, contacts, meetings, employees, attendance, and attendance report pages
- Clean glassmorphism UI with dark and light mode
- Responsive layout with dark and light mode
- Live attendance summary view backed by Supabase

## Setup

1. Install dependencies:

```bash
npm.cmd install
```

2. Ensure `.env` contains:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

3. Run the SQL in `supabase/schema.sql` in the Supabase SQL Editor.

4. Start the app:

```bash
npm.cmd run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## VS Code terminal note

If your VS Code terminal is using PowerShell and `npm` is blocked by execution policy, use `npm.cmd` instead of `npm`.
