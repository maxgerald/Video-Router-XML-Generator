# Deployment Guide - Simple Hosting with Ads

## Overview
This guide helps you deploy the Videohub XML Builder to simple static hosting platforms (like Netlify, Vercel, GitHub Pages) with ad support.

## Current Architecture

### Server-Side Dependencies
The app currently uses **3 API routes** that require server functionality:
1. `/api/parse` - Parses CSV/XLSX files
2. `/api/parse-advanced` - Advanced Excel parsing
3. `/api/generate` - Generates XML files

### Good News! ✅
All these operations can be moved **client-side** because:
- CSV parsing already uses `papaparse` (client-side library)
- Excel parsing uses `exceljs` (works in browser)
- XML generation uses `xmlbuilder2` (works in browser)
- No database or external services required

---

## Deployment Options

### Option 1: Vercel (Recommended - Easiest)
**Pros:**
- Free tier with serverless functions (API routes work as-is)
- Automatic deployments from GitHub
- Built-in CDN
- Easy ad integration

**Steps:**
1. Push code to GitHub
2. Connect repository to Vercel
3. Deploy automatically
4. API routes work without changes

**Cost:** Free for personal projects

---

### Option 2: Netlify (Also Great)
**Pros:**
- Free tier with serverless functions
- Easy GitHub integration
- Good ad support

**Steps:**
1. Push code to GitHub
2. Connect to Netlify
3. Build command: `npm run build`
4. Publish directory: `.next`
5. API routes work via Netlify Functions

**Cost:** Free tier available

---

### Option 3: Static Export (For Simple Hosting)
**Pros:**
- Works on any static host (GitHub Pages, Cloudflare Pages, etc.)
- No server costs
- Maximum compatibility

**Cons:**
- Requires converting API routes to client-side code
- Slightly larger bundle size

**Steps:**
1. Follow "Client-Side Conversion" guide below
2. Build static export
3. Deploy to any static host

---

## Client-Side Conversion (For Static Hosting)

### What Needs to Change

1. **Move parsing to client-side**
   - CSV: Already client-side ✅
   - Excel: Move `exceljs` parsing to browser
   - URL imports: Already use `fetch` ✅

2. **Move XML generation to client-side**
   - Already uses browser-compatible libraries ✅
   - Just need to call functions directly instead of API

3. **Update CSP headers for ads**
   - Allow ad script domains
   - Allow ad iframes

---

## Ad Integration Guide

### Supported Ad Networks
- Google AdSense
- Media.net
- PropellerAds
- Any ad network with JavaScript tags

### Ad Placement Locations
1. **Header** - Above main content
2. **Sidebar** - Left or right of tool
3. **Footer** - Below main content
4. **In-content** - Between sections

### CSP Header Updates Needed
The current CSP is very restrictive. For ads, you'll need to allow:
- Ad script domains
- Ad iframe sources
- Ad image sources

---

## Quick Start: Deploy to Vercel (5 minutes)

### Step 1: Prepare Repository
```bash
# Make sure your code is on GitHub
git add .
git commit -m "Ready for deployment"
git push origin main
```

### Step 2: Deploy to Vercel
1. Go to https://vercel.com
2. Sign up/login with GitHub
3. Click "New Project"
4. Import your repository
5. Click "Deploy"
6. Done! Your app is live

### Step 3: Add Ads
1. Get ad code from your ad network
2. Add to `app/layout.tsx` (see Ad Integration section)
3. Redeploy

---

## Quick Start: Static Export (For GitHub Pages)

### Step 1: Convert to Client-Side
See "Client-Side Conversion Steps" below

### Step 2: Build Static Export
```bash
npm run build
npm run export  # If configured
```

### Step 3: Deploy
```bash
# For GitHub Pages
npm install -g gh-pages
gh-pages -d out
```

---

## Client-Side Conversion Steps

### Step 1: Create Client-Side Parsing Utilities

Create `lib/client/parseClient.ts`:
```typescript
// Client-side file parsing
import { parseCsv } from '@/lib/parseCsv';
import { parseXlsx } from '@/lib/parseXlsx';

export async function parseFileClient(file: File): Promise<{
  headers: string[];
  rows: Array<Record<string, string>>;
  errors: string[];
  sheets?: any[];
  requiresAdvancedMapping?: boolean;
}> {
  const buffer = await file.arrayBuffer();
  
  if (file.name.endsWith('.csv')) {
    const text = new TextDecoder().decode(buffer);
    const result = parseCsv(text);
    return {
      headers: result.headers,
      rows: result.rows,
      errors: result.errors
    };
  } else {
    // Excel parsing - already works client-side!
    const result = await parseXlsx(buffer);
    const sheets = await getXlsxSheets(buffer);
    return {
      ...result,
      sheets,
      requiresAdvancedMapping: true
    };
  }
}
```

### Step 2: Create Client-Side XML Generator

Create `lib/client/generateClient.ts`:
```typescript
// Client-side XML generation
import { buildVideohubXml, RouteData } from '@/lib/buildVideohubXml';
import { getVideohubModel, createCustomModel } from '@/lib/models';

export function generateXmlClient(
  routes: RouteData[],
  modelKey: string
): { xml: string; filename: string } {
  let model = getVideohubModel(modelKey);
  
  if (!model && modelKey.startsWith('custom-')) {
    const match = modelKey.match(/custom-(\d+)x(\d+)/);
    if (match) {
      model = createCustomModel(parseInt(match[1]), parseInt(match[2]));
    }
  }
  
  if (!model) {
    throw new Error(`Invalid model key: ${modelKey}`);
  }
  
  const xml = buildVideohubXml(routes, model);
  const filename = `VideohubConfig_${model.name.replace(/\s+/g, '_')}_${routes.length}routes_${new Date().toISOString().split('T')[0]}.xml`;
  
  return { xml, filename };
}
```

### Step 3: Update Components to Use Client Functions

Update `app/review/page.tsx`:
```typescript
// Replace API call with client function
import { generateXmlClient } from '@/lib/client/generateClient';

const handleGenerateXml = async () => {
  // ... validation code ...
  
  try {
    const { xml, filename } = generateXmlClient(routes, modelKey);
    
    // Create download
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    // Handle error
  }
};
```

### Step 4: Update Next.js Config for Static Export

Update `next.config.js`:
```javascript
const nextConfig = {
  output: 'export', // Enable static export
  images: {
    unoptimized: true // Required for static export
  },
  // ... rest of config
};
```

---

## Ad Integration

### Step 1: Update Layout for Ads

Update `app/layout.tsx`:
```typescript
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* AdSense or other ad scripts */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXX"
          crossOrigin="anonymous"
        />
      </head>
      <body className={inter.className}>
        {/* Header Ad */}
        <div className="ad-container ad-header">
          <ins
            className="adsbygoogle"
            style={{ display: 'block' }}
            data-ad-client="ca-pub-XXXXXXXXXX"
            data-ad-slot="XXXXXXXXXX"
            data-ad-format="auto"
          />
        </div>
        
        <div className="min-h-screen bg-background">
          <main className="container mx-auto px-4 py-8">
            {children}
          </main>
        </div>
        
        {/* Footer Ad */}
        <div className="ad-container ad-footer">
          <ins
            className="adsbygoogle"
            style={{ display: 'block' }}
            data-ad-client="ca-pub-XXXXXXXXXX"
            data-ad-slot="XXXXXXXXXX"
            data-ad-format="auto"
          />
        </div>
        
        {/* Initialize ads */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (adsbygoogle = window.adsbygoogle || []).push({});
            `
          }}
        />
      </body>
    </html>
  );
}
```

### Step 2: Update CSP Headers

Update `next.config.js`:
```javascript
headers: [
  {
    source: '/(.*)',
    headers: [
      {
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://pagead2.googlesyndication.com https://www.googletagmanager.com",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob: https://*.googlesyndication.com https://*.google-analytics.com",
          "font-src 'self' data:",
          "connect-src 'self' https://*.google-analytics.com",
          "frame-src 'self' https://*.googlesyndication.com https://*.doubleclick.net",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'self'"
        ].join('; ')
      },
      // ... other headers
    ]
  }
]
```

### Step 3: Add Ad Styles

Add to `app/globals.css`:
```css
/* Ad Container Styles */
.ad-container {
  width: 100%;
  margin: 1rem 0;
  text-align: center;
}

.ad-header {
  margin-bottom: 2rem;
}

.ad-footer {
  margin-top: 2rem;
}

.ad-sidebar {
  position: sticky;
  top: 2rem;
  width: 300px;
  margin-left: 2rem;
}

/* Responsive ads */
@media (max-width: 768px) {
  .ad-sidebar {
    display: none;
  }
}
```

---

## Testing Before Deployment

### Test Checklist
- [ ] File upload works
- [ ] CSV parsing works
- [ ] Excel parsing works
- [ ] XML generation works
- [ ] Download works
- [ ] Ads display correctly
- [ ] Mobile responsive
- [ ] No console errors

### Local Testing
```bash
# Test production build locally
npm run build
npm run start

# Or test static export
npm run build
npx serve out
```

---

## Environment Variables (If Needed)

Create `.env.local` for ad configuration:
```env
NEXT_PUBLIC_ADS_ENABLED=true
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXX
```

---

## Troubleshooting

### Issue: Ads Not Showing
- Check CSP headers allow ad domains
- Verify ad script is loaded
- Check browser console for errors
- Ensure ad account is approved

### Issue: File Parsing Fails
- Check browser console
- Verify file size limits
- Check CORS if using URL imports

### Issue: Build Fails
- Check Node.js version (18+)
- Clear `.next` folder
- Run `npm install` again

---

## Recommended Hosting Platforms

### For Serverless Functions (API Routes Work)
1. **Vercel** - Best Next.js support
2. **Netlify** - Good alternative
3. **AWS Amplify** - Enterprise option

### For Static Hosting (After Conversion)
1. **GitHub Pages** - Free, simple
2. **Cloudflare Pages** - Fast, free
3. **Firebase Hosting** - Google's option

---

## Cost Comparison

| Platform | Free Tier | Paid Tier | Best For |
|----------|-----------|-----------|----------|
| Vercel | 100GB bandwidth | $20/mo | Next.js apps |
| Netlify | 100GB bandwidth | $19/mo | Static sites |
| GitHub Pages | Unlimited | Free | Open source |
| Cloudflare Pages | Unlimited | Free | High traffic |

---

## Next Steps

1. **Choose deployment method** (Vercel recommended)
2. **Add ad code** to layout
3. **Update CSP headers** for ads
4. **Test locally** before deploying
5. **Deploy and monitor**

---

**Need Help?** Check the main README.md or create an issue on GitHub.

