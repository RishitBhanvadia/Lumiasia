# Lumiasia Option 2 — Email Draft & WhatsApp Inquiry Setup (Host-Agnostic)

This setup is 100% static and works on any web host (no Vercel or custom server required).

Both **Send an Inquiry** (email draft) and **Send on WhatsApp** validate all required fields and privacy consent first, then open the client's email app or WhatsApp with a pre-filled, structured message containing:
- Reference number (`LUM-YYYY-XXXX`)
- Client's Name
- Client's Email address
- Client's Phone / WhatsApp number
- Project Scope (what they are planning)
- Notes (if entered)

---

## What to Configure (2 Values)

Open `.env` (or `.env.local`) in the project root and set:

```env
VITE_OPTION2_EMAIL=your-studio-email@example.com
VITE_OPTION2_WHATSAPP_NUMBER=9198XXXXXXXX
```

- **`VITE_OPTION2_EMAIL`**: The inbox that receives the drafted `mailto:` email (defaults to `hello@lumiasia.in` if left blank).
- **`VITE_OPTION2_WHATSAPP_NUMBER`**: Your WhatsApp number **with country code** (for India, start with `91`, no spaces or `+` needed).

Rebuild with `npm run build` after updating `.env` so the static `dist/` bundle picks up your values.
