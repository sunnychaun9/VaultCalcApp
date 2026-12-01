# VaultCalc — Release Steps (do these in order)

Run `npm run release:check` after each step. It tells you what is still missing.

## 1. Release signing key (one time, never lose it)
```powershell
cd android
keytool -genkeypair -v -storetype PKCS12 -keystore vaultcalc-upload.keystore -alias vaultcalc-upload -keyalg RSA -keysize 2048 -validity 10000
copy signing.properties.example signing.properties
```
Edit `android/signing.properties`: put the two passwords you chose. Back up the `.keystore` file and the passwords in a password manager. Both are gitignored.

## 2. Firebase config
Firebase Console > your project > Project settings > Your apps > Android app `com.vaultcalcapp` > **Download google-services.json**. Save it as `android/app/google-services.json`. If no Android app exists yet, add one with package name `com.vaultcalcapp`.

## 3. Sentry token
Sentry > Settings > Auth Tokens > Create token (scopes: `project:releases`, `org:read`). Then:
```powershell
copy android\sentry.properties.example android\sentry.properties
```
Fill in org slug, project slug, and token.

## 4. Host the privacy policy
Upload `store/privacy-policy.html` to any public URL (GitHub Pages, Netlify, your domain). Then tell Claude the URL so it can be set in the app and the TODO removed. The contact email in the policy (privacy@vaultcalcapp.com) must be a real inbox you check, or change it.

## 5. Decide on Uninstall Protection
Device Admin usage is the most likely reason for a Play rejection. Recommended: ship v1 without it. Say "remove uninstall protection" and Claude will do it. If you want to keep it, use the declaration text in `store/play-console-declarations.md` section 3.

## 6. Build the release bundle
```powershell
npm run release:bundle
```
Output: `android/app/build/outputs/bundle/release/app-release.aab`.

## 7. Test the release build on a real phone
Install the AAB via `bundletool` or upload to Play Console **Internal testing** and install from the Play link. Walk through `vaultcalc/docs/QA_CHECKLIST.md`. Pay special attention to: billing purchase and restore (needs a License tester account in Play Console > Setup > License testing), ads loading, Google Drive backup, and the lists (images, albums, docs, notes) loading from a cold start.

## 8. Google Play Console
1. Create the app (name, default language, app or game, free). Package name is fixed once the first bundle is uploaded.
2. **Store listing**: paste from `store/listing.md`. Upload 512 px icon, 1024x500 feature graphic, at least 2 phone screenshots.
3. **App content** (Policy section): privacy policy URL, ads = yes, target audience 18+, Data Safety from `store/play-console-declarations.md` section 5, content rating questionnaire, declarations for Accessibility Service and Notification Listener (sections 1 and 2), plus the demo video.
4. **Monetize > Products > Subscriptions**: create the products with the exact product IDs the app expects (check `src/services/billing/`), set prices, activate them.
5. **Setup > License testing**: add your own Gmail so you can test purchases for free.
6. **Testing > Internal testing**: upload the AAB, add testers, install and verify. New personal developer accounts must then run a **closed test with 12+ testers for 14 days** before production is unlocked.
7. **Production**: create release, upload the same AAB, roll out.

## 9. After publishing
- AdMob: link the AdMob app to the Play listing (AdMob > Apps > App settings).
- Firebase: verify events arrive in DebugView / Analytics.
- Sentry: trigger a test crash and check the stack trace is symbolicated.
