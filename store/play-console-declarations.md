# Play Console — Declaration Forms (copy/paste text)

Google Play asks for these in **Policy > App content** after you upload the first bundle.
Each one is reviewed manually. Be precise and honest. The text below matches what the code actually does.

---

## 1. Accessibility Service declaration (App Lock)

**Is your app's core functionality an accessibility tool for users with disabilities?** → No

**Why does the app use the AccessibilityService API?**

> VaultCalc includes an optional "App Lock" feature that lets the user protect other apps on their device (for example Gallery or WhatsApp) with the same PIN or fingerprint used for the vault. The AccessibilityService is used for one purpose only: to receive TYPE_WINDOW_STATE_CHANGED events so the app can learn which package has just come to the foreground. If that package is on the user's lock list, VaultCalc shows its own lock screen on top of it. The service does not read window content, does not log keystrokes, does not perform gestures or clicks on behalf of the user, and does not transmit any data off the device. The feature is off by default, is enabled by the user from Settings > App Lock, and the user is sent to Android's own Accessibility settings screen to grant it, where it can be revoked at any time.

**Prominent disclosure shown in-app before enabling** (make sure the App Lock screen shows this or equivalent before opening system settings):

> App Lock needs the Accessibility permission to see which app is open so it can lock the apps you choose. VaultCalc does not read or collect anything shown on your screen.

**Video:** record a 30 to 60 second screen capture showing Settings > App Lock > disclosure > system Accessibility page > locking an app. Upload it as an unlisted YouTube link.

---

## 2. Notification Listener declaration (Notification Privacy)

**Why does the app use BIND_NOTIFICATION_LISTENER_SERVICE?**

> VaultCalc includes an optional "Notification Privacy" feature. For apps the user selects, it hides the content of incoming notifications (sender and message preview) so private messages are not visible on the lock screen or to someone glancing at the device. The listener only inspects notifications from user-selected packages and only to cancel or replace them with a generic placeholder. Notification contents are never stored permanently, never analysed, and never leave the device. The feature is off by default and the user must explicitly grant Notification Access in Android system settings.

**Prominent disclosure text in-app:**

> Notification Privacy needs Notification Access to hide message previews from the apps you choose. Notifications are processed only on your device and are never saved or shared.

---

## 3. Device Admin — REMOVED from v1 (no declaration needed)

Google Play policy strongly discourages Device Admin for consumer apps and routinely rejects apps that use it for "uninstall prevention". The manifest only requests the `force-lock` policy, which is the mildest, but the feature's stated purpose (blocking uninstall) is exactly what reviewers flag.

Options:
- **Safest:** hide the Uninstall Protection screen and remove `VaultDeviceAdminReceiver` from the manifest for the first release. Add it back later once the app has review history.
- **If keeping it, declaration text:**

> VaultCalc offers an optional "Uninstall Protection" feature. When the user enables it, the app registers as a Device Administrator requesting only the force-lock policy. This prevents the app from being uninstalled by a third party who gains temporary access to an unlocked phone, which would permanently destroy the user's encrypted vault. The user can disable it at any time from Settings or from Android's Device admin apps screen. No other administrator capabilities are requested, and the feature collects no data.

---

## 4. Permission justifications

| Permission | Justification |
|---|---|
| CAMERA | Optional Intruder Selfie (photo after failed unlock) and in-vault camera. Off until the user enables it. |
| RECORD_AUDIO | Audio track for videos recorded with the in-vault camera. Only active while recording. |
| READ_MEDIA_IMAGES / READ_MEDIA_VIDEO | Import photos and videos the user selects into the encrypted vault. |
| ACCESS_COARSE_LOCATION | Optional, off by default. Records approximate location of a failed unlock attempt in the Intruder Log. Never used otherwise. |
| POST_NOTIFICATIONS | Reminder notifications (for example "import your first photos"). Can be disabled. |
| `<queries>` MAIN/LAUNCHER intent | Lists installed launchable apps so the user can pick which ones to protect with App Lock. This is not QUERY_ALL_PACKAGES. |

---

## 5. Data Safety form answers

**Does your app collect or share any of the required user data types?** → Yes

| Data type | Collected? | Shared? | Required or optional | Purpose | Notes |
|---|---|---|---|---|---|
| Photos and videos | Collected (on-device only) | No | Optional | App functionality | Encrypted on device, never sent to the developer. If the form allows, mark as processed on-device. The only upload is to the user's own Google Drive. |
| Approximate location | Collected | No | Optional | App functionality (Intruder log) | Only when user enables Intruder Location Logging. Stored on device. |
| Purchase history | Collected | No | Required for premium | App functionality | Google Play Billing. |
| Crash logs | Collected | Yes (Sentry) | Required | Analytics, app functionality | Anonymous. |
| Diagnostics | Collected | Yes (Sentry) | Required | Analytics | Anonymous. |
| App interactions | Collected | Yes (Firebase Analytics, AdMob) | Required | Analytics, advertising | Advertising ID collection for analytics is disabled. AdMob uses the advertising ID with UMP consent. |
| Device or other IDs | Collected | Yes (AdMob, Firebase, Sentry) | Required | Advertising, analytics | Advertising ID (AdMob, with consent) and Firebase app instance ID. |
| Email address | Collected (on-device only) | No | Optional | Account management | Only if the user connects Google Drive. Stored locally to show connection status. |

**Is all user data encrypted in transit?** → Yes. TLS is enforced through the network security config.
**Do you provide a way for users to request data deletion?** → Yes. Users delete files in-app or uninstall. Drive backups are deletable in the app. Point to the "Data Retention and Deletion" section of the privacy policy.
**Account creation:** None. Google Sign-In is only used to access the user's own Drive.

---

## 6. Content rating questionnaire

Category: **Utility / Productivity**. Answer No to violence, sexuality, language, controlled substances and gambling. Answer **Yes** to "Does the app contain ads?" and **Yes** to "Does the app allow users to purchase digital goods?". "Does the app share user location?" → **No**. Location is stored on device only and is not shared with other users.

## 7. Ads declaration

Does your app contain ads? → **Yes**. Google AdMob: interstitial, rewarded and app open formats.

## 8. Target audience

Target age: **18 and over**. Do not select any group under 13. That triggers the Families policy, which bans most of this app's monetization and permissions.
