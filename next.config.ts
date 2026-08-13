import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  async headers() {
    const connectSrc = ["'self'", process.env.NEXT_PUBLIC_SUPABASE_URL].filter(Boolean).join(" ");
    const csp = ["default-src 'self'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'", "object-src 'none'", `connect-src ${connectSrc}`, "img-src 'self' data: blob:", "font-src 'self' data:", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'", "upgrade-insecure-requests"].join("; ");
    return [{source:"/:path*",headers:[
      {key:"Content-Security-Policy",value:csp},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Cross-Origin-Opener-Policy",value:"same-origin"},
    ]}];
  },
};

export default nextConfig;
