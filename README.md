# DEV INDRA ENTERPRISES

## Local preview

Use Node 24+ and npm. From this directory run `npm ci`, then `npm run dev`. Open http://localhost:5173 and http://localhost:5173/admin. Select **Open local demo**. Use sample contact details only. Browser storage is readable by anyone with access to that browser profile. Clear site data to reset the demo. Demo changes do not migrate to Firebase.

All 87 entries are illustrative. See IMAGE_LICENSE_REPORT.md and COPYRIGHT_AUDIT.md before publication. Check every image, product, minimum, pack size, industry, company detail and policy before launch. Leave prices empty to show Get Best Price. Confirm prices per ordering unit. After review, turn off the sample notice in Admin → Products. The homepage photo strips link to matching product pages or fall back to the catalogue. Translate custom copy by adding matching entries to src/translations/index.ts. Storefront labels are available in English, Hindi and Tamil. Admin and inventory text default to English.

## Enquiries

The cart stores quantities locally. The subtotal excludes unpriced lines. Send Order on WhatsApp opens a draft containing entered details. Customers must review and send it. The website cannot verify delivery. The separate enquiry button saves a record in Firestore when configured. No payment, order confirmation, email or notification service is included. Check Admin → Enquiries for new records and close, delete or export them. Review retention and consent before using real customer details.

## Connect Firebase

1. Create a Firebase project and register a web app. Enable email/password authentication, create Firestore in production mode and provision Storage. Check billing requirements for your project. Add your site domain to Authentication authorized domains.
2. Copy .env.example to .env.local. Populate every Firebase variable from the web app configuration and set VITE_SITE_URL to the public HTTPS origin without a trailing slash. Restart Vite after changing environment variables. VITE_FIREBASE_PROJECT_ID switches on cloud mode. Never publish a demo build for customer use. VITE variables are public. Keep all service account keys and passwords outside the project.
3. With the Firebase CLI installed, run `firebase login` then `firebase deploy --only firestore:rules,storage --project YOUR_PROJECT_ID`. Review existing rules first as this replaces them. Only public/site and uploaded images are publicly readable. Public visitors can create validated enquiries. Only admins can read them or change the catalogue.
4. Create your operator in Authentication and copy its UID. On a trusted workstation in a separate directory with firebase-admin installed and Application Default Credentials for this project, run the following .mjs file once. Substitute the UID. Preserve existing claims.

```js
import {initializeApp, applicationDefault} from 'firebase-admin/app'
import {getAuth} from 'firebase-admin/auth'
initializeApp({credential:applicationDefault()})
const auth = getAuth()
const user = await auth.getUser('YOUR_OPERATOR_UID')
await auth.setCustomUserClaims(user.uid,{...user.customClaims, admin:true})
```

5. Sign in at /admin. Saving the first change creates public/site from the sample catalogue. Test in a staging project with an admin and an ordinary account. Verify unauthorized reads of enquiries and writes to the catalogue and Storage are denied. Verify upload, edits, contact submission and CSV export. Configure monitoring and abuse controls such as App Check before launch.
6. This small catalogue uses one Firestore document with a 1 MiB limit. Avoid concurrent edits because the last save wins. Images go to Storage, with links stored in the document. Remove unused uploads in Storage when no longer referenced. Demo uploads instead use limited local browser storage. Back up before bulk changes.

## Checks and build

- `npm test` checks totals, minimums and message encoding.
- `npm run build` runs TypeScript, generates robots.txt and the sitemap, and builds dist.
- With Edge installed and Vite running in **demo mode**, run `node browser.mjs` and `node admin-test.mjs`. These use isolated profiles and synthetic details. Never run demo tests against live data.
- Sitemap entries use the seed catalogue. Update sitemap.mjs when publishing new product or category URLs. Metadata is updated client-side. Social crawlers without JavaScript may see only the default preview.
- Run node verify-site.mjs after a build with the local demo server running.

## Deployment

**Vercel** — Import the repository, select dev-indra-enterprises as the root if needed, choose Vite, use Node 24+, set all environment variables, build with npm run build and publish dist. vercel.json handles deep links. Deploy Firebase rules separately.

**Firebase Hosting** — With the production .env.local configured, run npm ci, npm run build and then `firebase deploy --only hosting --project YOUR_PROJECT_ID`. firebase.json serves dist with a fallback to index.html. Deploy rules as above. Check /products/stationery, /admin, /sitemap.xml, WhatsApp drafts and contact submissions on the final domain.

