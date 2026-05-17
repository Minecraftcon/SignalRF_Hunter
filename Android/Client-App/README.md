# Signal Hunt Android Client

This is the Android player client scaffold.

## Toolchain

The project is pinned to:

- SDK: `/home/shado/envs/android-sdk`
- JDK: `/home/shado/envs/jdk-17`
- Gradle: `/home/shado/envs/gradle-8.5`

## What is implemented

- Kotlin Android app scaffold
- Compose auth screen
- Email/password sign-in
- Email/password account creation
- Google sign-in flow wiring
- Firebase Auth dependencies

## Required Firebase client files before a real build/install

You still need:

1. `google-services.json`
   - place it here:
   - `Android/Client-App/app/google-services.json`

2. Real web client ID
   - replace `REPLACE_WITH_FIREBASE_WEB_CLIENT_ID` in:
   - `Android/Client-App/app/src/main/res/values/strings.xml`

3. Android app registration in Firebase
   - package name should match:
   - `com.signalhunt.player`

4. If using Google sign-in on device:
   - add the app SHA-1/SHA-256 fingerprints in Firebase project settings

## Build

```bash
cd /home/shado/Documents/framework/STreamUS/Android/Client-App
./build-client.sh
```

## Current likely blocker

If `google-services.json` is missing, the Google services plugin will fail during the Android build.
