#!/usr/bin/env node
/**
 * VaultCalc - Release preflight check
 *
 * Verifies everything a Play Store release build needs is in place BEFORE
 * running gradle. Fails fast with a clear message instead of a cryptic build
 * error or, worse, a debug-signed bundle.
 *
 * Usage:  node scripts/release-preflight.js
 *         npm run release:check   (also runs lint + typecheck)
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const failures = [];
const warnings = [];

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}
function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}
function fail(msg, fix) {
  failures.push({ msg, fix });
}
function warn(msg, fix) {
  warnings.push({ msg, fix });
}

// 1. Release signing -------------------------------------------------------
if (!exists('android/signing.properties')) {
  fail(
    'android/signing.properties is missing — release build would be signed with the DEBUG keystore.',
    'Copy android/signing.properties.example to android/signing.properties and fill it in.',
  );
} else {
  const props = Object.fromEntries(
    read('android/signing.properties')
      .split(/\r?\n/)
      .filter((l) => l.trim() && !l.trim().startsWith('#'))
      .map((l) => l.split('=').map((s) => s.trim())),
  );
  for (const k of ['storeFile', 'storePassword', 'keyAlias', 'keyPassword']) {
    if (!props[k] || props[k] === 'CHANGE_ME') {
      fail(`android/signing.properties: "${k}" is missing or still CHANGE_ME.`);
    }
  }
  if (props.storeFile && !fs.existsSync(path.join(root, 'android/app', props.storeFile))) {
    fail(
      `Keystore not found at android/app/${props.storeFile} (storeFile is relative to android/app/).`,
      'Generate it with the keytool command in android/signing.properties.example.',
    );
  }
}

// 2. Firebase ---------------------------------------------------------------
if (!exists('android/app/google-services.json')) {
  fail(
    'android/app/google-services.json is missing — the Google Services gradle plugin will fail the build.',
    'Firebase Console > Project settings > Your apps > com.vaultcalcapp > Download google-services.json.',
  );
} else {
  try {
    const gs = JSON.parse(read('android/app/google-services.json'));
    const pkgs = (gs.client || []).map((c) => c.client_info?.android_client_info?.package_name);
    if (!pkgs.includes('com.vaultcalcapp')) {
      fail('google-services.json does not contain an Android app with package com.vaultcalcapp.');
    }
  } catch (e) {
    fail('google-services.json is not valid JSON.');
  }
}

// 3. Sentry mapping upload -------------------------------------------------
if (!exists('android/sentry.properties')) {
  fail(
    'android/sentry.properties is missing — release build uploads R8 mappings to Sentry and needs an auth token.',
    'Copy android/sentry.properties.example to android/sentry.properties and fill in the token.',
  );
} else if (/CHANGE_ME|YOUR_SENTRY/.test(read('android/sentry.properties'))) {
  fail('android/sentry.properties still contains placeholder values.');
}

// 4. Build flags ------------------------------------------------------------
const gradle = read('android/app/build.gradle');
const releaseBlock = gradle.slice(gradle.indexOf('release {', gradle.indexOf('buildTypes')));
if (!/ENABLE_FLAG_SECURE",\s*"true"/.test(releaseBlock)) {
  fail('ENABLE_FLAG_SECURE is not "true" in the release buildType — screenshots of the vault would be allowed.');
}
if (!/minifyEnabled\s+enableProguardInReleaseBuilds/.test(gradle) || !/enableProguardInReleaseBuilds\s*=\s*true/.test(gradle)) {
  warn('R8/ProGuard minification is not enabled for release.');
}

// 5. Placeholders left in source -------------------------------------------
const placeholderChecks = [
  ['src/features/settings/screens/PrivacyPolicyScreen.tsx', /TODO: Replace with your actual hosted privacy policy URL/],
  ['src/services/googleDrive/config.ts', /GOOGLE_WEB_CLIENT_ID = 'YOUR_/],
];
for (const [file, re] of placeholderChecks) {
  if (exists(file) && re.test(read(file))) {
    fail(`${file} still contains a placeholder that must be replaced before release.`);
  }
}

// 6. Version sanity ---------------------------------------------------------
const pkg = JSON.parse(read('package.json'));
if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) {
  fail(`package.json version "${pkg.version}" is not plain semver — build.gradle derives versionCode from it.`);
}

// 7. Debug leftovers --------------------------------------------------------
const manifest = read('android/app/src/main/AndroidManifest.xml');
if (/android:debuggable="true"/.test(manifest)) fail('AndroidManifest.xml has android:debuggable="true".');
if (/usesCleartextTraffic="true"/.test(manifest)) fail('AndroidManifest.xml allows cleartext traffic.');

// Report ---------------------------------------------------------------------
console.log('\nVaultCalc release preflight\n===========================');
for (const w of warnings) {
  console.log(`\n⚠  ${w.msg}`);
  if (w.fix) console.log(`   → ${w.fix}`);
}
for (const f of failures) {
  console.log(`\n✖  ${f.msg}`);
  if (f.fix) console.log(`   → ${f.fix}`);
}
if (failures.length === 0) {
  console.log('\n✔  All release preflight checks passed.');
  console.log('   Build with:  cd android && ./gradlew bundleRelease');
  console.log('   Output:      android/app/build/outputs/bundle/release/app-release.aab\n');
  process.exit(0);
}
console.log(`\n${failures.length} blocking issue(s). Fix them, then re-run: npm run release:check\n`);
process.exit(1);
