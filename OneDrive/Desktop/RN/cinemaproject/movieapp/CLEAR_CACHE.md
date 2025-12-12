# Clear App Icon Cache

If you're still seeing the old "movieapp" icon, follow these steps:

## Quick Fix

1. **Stop the Expo server** (Ctrl+C)

2. **Clear Expo cache:**
   ```bash
   npx expo start --clear
   ```

3. **If using Android:**
   ```bash
   # Delete Android build folder
   rm -rf android
   # Or on Windows:
   rmdir /s android
   ```

4. **Rebuild the app:**
   ```bash
   npx expo prebuild --clean
   npx expo run:android
   ```

## Alternative: Full Clean

1. Delete `.expo` folder
2. Delete `node_modules` folder
3. Delete `android` and `ios` folders (if they exist)
4. Run `npm install`
5. Run `npx expo prebuild --clean`
6. Run `npx expo start --clear`

This will regenerate all native code with the new Instagram branding.

