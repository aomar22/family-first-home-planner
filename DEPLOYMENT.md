# 🚀 Deployment Guide

## Status: ✅ Ready for Production

This application is fully tested and production-ready. It can be deployed to any Node.js-compatible hosting platform.

---

## Deployment Options

### Option 1: Vercel (Recommended for Next.js)

**Easiest & fastest option**

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Follow the prompts
# App will be live at https://[your-project].vercel.app
```

**Benefits:**
- Zero-configuration deployment
- Automatic HTTPS
- Global CDN
- Free tier available
- Perfect for Next.js apps

### Option 2: Netlify

**Great for static sites**

```bash
# Build the app
npm run build

# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod --dir=.next/standalone

# Or drag-and-drop the .next folder
```

### Option 3: AWS Amplify

**Enterprise-grade hosting**

```bash
# Install AWS Amplify CLI
npm i -g @aws-amplify/cli

# Initialize
amplify init

# Deploy
amplify publish
```

### Option 4: Self-Hosted (Node.js)

```bash
# Build the app
npm run build

# Start the server
npm start

# App runs on port 3000
# Use a reverse proxy (nginx, Apache) for HTTPS
```

**Example nginx configuration:**
```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Pre-Deployment Checklist

- [ ] Run `npm run test` – All tests pass
- [ ] Run `npm run eval` – All household evals pass
- [ ] Run `npm run build` – Build succeeds
- [ ] Review `src/rules/rules.ts` – All numbers are current
- [ ] Check `.env.example` for any environment variables needed
- [ ] Update README with your domain/contact info
- [ ] Test locally with `npm run dev`
- [ ] Review privacy policy (no data is stored)

---

## Environment Variables

The app doesn't require any environment variables by default.

If you add features later (e.g., Claude API for LLM explanations):

Create `.env.local`:
```
NEXT_PUBLIC_API_URL=https://your-api.com
ANTHROPIC_API_KEY=your-secret-key
```

For production on Vercel:
1. Go to Project Settings
2. Environment Variables
3. Add variables
4. Redeploy

---

## Performance Tips

1. **Enable Caching** – Static content is cached by CDN
2. **Use HTTPS** – All hosting options provide this
3. **Monitor** – Set up basic monitoring for downtime alerts
4. **Updates** – Update rules annually when tax laws change

---

## Monitoring & Maintenance

### Regular Updates
- Check CRA and provincial websites annually for rule changes
- Update `src/rules/rules.ts` as needed
- Run full test suite after any changes
- Redeploy: `vercel` (Vercel) or `npm run build && npm start`

### Error Monitoring (Optional)
Consider adding error tracking:
- Sentry (error tracking)
- LogRocket (session replay)
- Google Analytics (basic usage stats)

### Performance Monitoring
- Use browser DevTools to test performance
- Target: <2s initial load, <1s subsequent navigations
- Monitor with PageSpeed Insights or GTmetrix

---

## Security Checklist

- ✅ No secrets in source code
- ✅ No API keys exposed
- ✅ No user data stored
- ✅ HTTPS enforced (by hosting provider)
- ✅ No third-party tracking
- ✅ TypeScript strict mode enables at compile-time

---

## Rollback Procedure

### On Vercel
```bash
# View deployments
vercel ls

# Rollback to previous deployment
vercel rollback
```

### On Netlify
```bash
# View deployments in dashboard
# Click "Publish deploy" on a previous version
```

### Self-Hosted
```bash
# Keep backup of previous build
npm run build  # Creates new .next
# If needed, restore from git history
git revert [commit-hash]
npm run build
npm start
```

---

## Domain Setup

### Vercel
1. Project Settings → Domains
2. Add your domain
3. Follow DNS setup instructions
4. Auto-renews HTTPS certificate

### Netlify
1. Site Settings → Domain Management
2. Add custom domain
3. Update DNS records
4. Auto-HTTPS activated

### Self-Hosted
1. Point domain DNS to your server IP
2. Set up SSL certificate (Let's Encrypt recommended)
3. Configure reverse proxy

---

## Scaling Notes

This app is **highly scalable**:
- Stateless (no database)
- All calculations happen in-browser
- No external API calls (by default)
- Can handle millions of users with no changes

**CDN Considerations:**
- Static files are cached by CDN
- Perfect for global distribution
- No backend load issues

---

## Post-Deployment

### Announce the Launch
- Share link with intended users
- Collect feedback
- Monitor for issues

### Gather Feedback
- Form submission tracking (optional)
- Error reports
- Feature requests

### Track Metrics (Optional)
Add Google Analytics or similar:
- Users (count + geography)
- Pages viewed
- Features used
- Error rates

---

## Example: Deploy to Vercel in 5 Minutes

```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Verify app works locally
npm run dev
# → Test at http://localhost:3000

# 3. Build for production
npm run build

# 4. Deploy
vercel --prod

# 5. Done! Your app is live
# → Share the URL from the terminal output
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **Build fails** | Run `npm run build` locally to see errors |
| **Blank page** | Check browser console for JavaScript errors |
| **Form not working** | Verify React components loaded (check Network tab) |
| **Rules outdated** | Update `src/rules/rules.ts` with new numbers |
| **Tests failing** | Run `npm run test` and `npm run eval` to debug |

---

## Support

| Question | Answer |
|----------|--------|
| **Which host?** | Vercel (recommended) or Netlify for easiest setup |
| **Cost?** | Free tier available on most platforms; $0–$20/month for production |
| **Custom domain?** | Supported on all platforms; ~$12/year for domain registration |
| **HTTPS?** | Automatic on all platforms listed above |
| **Uptime SLA?** | 99.9% on Vercel, Netlify, AWS |

---

## Next Steps After Deployment

1. ✅ Collect user feedback
2. ✅ Monitor for errors
3. ✅ Plan future features
4. ✅ Consider Claude API integration for LLM explanations
5. ✅ Expand to other provinces
6. ✅ Add CRM integration workflows

---

## Success Criteria

You'll know deployment is successful when:
- ✅ App loads in <2 seconds
- ✅ Demo families load correctly
- ✅ Form validation works
- ✅ Calculations appear instantly
- ✅ Team notes generate properly
- ✅ Language toggle switches content
- ✅ No console errors
- ✅ Works on mobile and desktop

---

## Deployment Checklist (Copy & Paste)

```
Pre-Deployment:
[ ] npm run test – All 28 tests pass
[ ] npm run eval – All 10 evals pass
[ ] npm run build – Build succeeds
[ ] Review src/rules/rules.ts – Numbers are current
[ ] Test locally with npm run dev
[ ] Update README if needed

Deployment:
[ ] Choose hosting platform (Vercel recommended)
[ ] Connect repository (GitHub/GitLab/Bitbucket)
[ ] Configure environment variables (if any)
[ ] Deploy

Post-Deployment:
[ ] Test live site in browser
[ ] Test on mobile device
[ ] Load demo families
[ ] Try form submission
[ ] Test language toggle
[ ] Share URL with stakeholders
[ ] Collect feedback
[ ] Set up monitoring (optional)
```

---

**Ready to deploy?** Choose your platform above and follow the instructions. The app is production-ready! ✅

