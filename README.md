# TrotroLive Station Master

Station-level operations dashboard for TrotroLive.

The Station Master app represents the local neurons of the trotro network. It helps station operators manage vehicles, drivers, mates, zones and station queues without giving them global super admin access.

## Product Scope

Station Masters can:

- view local station dashboard metrics;
- manage vehicles assigned to their region/zones;
- manage drivers and mates;
- monitor queues;
- manage operational zones;
- view local live activity.

Station Masters should not see global network controls unless they are also staff/super admin.

## Authentication

Station Master uses trusted backoffice login:

- email/password;
- endpoint: `/accounts/api/auth/backoffice-login/`;
- required role: `is_station_master`;
- staff users may be allowed as an override.

Phone OTP is for passengers and drivers, not this app.

## Stack

- Vite
- React 19
- TypeScript
- Tailwind CSS
- Axios
- Recharts

## Environment

Create `.env`:

```bash
VITE_API_URL=http://localhost:8000
```

## Local Development

Recommended port:

```bash
npm install
npm run dev -- --host 0.0.0.0 --port 3002 --strictPort
```

Official local URL:

```txt
http://localhost:3002
```

## System Contract

See:

- `C:\Users\Mr LEYE\Documents\404 Solutions\SYSTEM_MAP.md`
- `C:\Users\Mr LEYE\Documents\404 Solutions\API_CONTRACT.md`
