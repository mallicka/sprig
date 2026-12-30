# Sprig

Sprig is a local nutrition diary for iOS, Android, and web. Built with Expo SDK 58, React Native, Expo Router, Uniwind, Tailwind CSS, and Moti.

<p>
  <img src="./docs/welcome.png" alt="Sprig welcome screen" width="240">
  <img src="./docs/diary.png" alt="Daily calorie and macro dashboard" width="240">
</p>

## Run

Use Node.js 24 and npm. No account, backend, or environment variables are required.

```sh
npm ci
npx expo start
```

Scan the QR code with an SDK 58 compatible Expo Go client on the same network. For the web app, press **w** or run `npm run web`. To build locally for a device, run `npx expo run:ios --device` on macOS with Xcode or `npx expo run:android --device` with the Android toolchain.

## Try the diary

- Set daily calorie and macro targets plus an optional goal weight. **Skip** uses editable example targets. They are not personalized medical recommendations.
- Choose a day and meal. Search by name, change servings, pick an optional photo, and log the food. Tap an entry to change its amount, meal, date, or photo, or to delete it.
- Open **Library** to create a food or a recipe. Select ingredients, adjust quantities and yield, and log a portion. Existing entries retain their original nutrition values when the library changes.
- Scan a package or enter a UPC such as `016000275263`. Tap the bookmark to keep the result. If a code is missing, choose **Look up online** or **Create food**. Save the result to make future scans work offline. Saved labels take priority over the bundled catalog.
- In **Progress**, record weight in kilograms, a photo, or both. Logging food earns 10 points per item. Weight and photos earn 15 points each per day. Streaks count consecutive calendar days independently, with today available to extend yesterday’s streak. Deleting records recalculates rewards.
- In **Settings → Meal reminders**, add one or more local times and save. Remove every time and save to disable reminders. The device controls delivery and permission.

## Local storage and platform differences

Native builds store the diary in Expo SQLite and photos in the application's document directory. The web client uses IndexedDB in the current browser and origin. There is no sign-in or cloud sync. Only an explicit tap on **Look up online** sends the scanned number to [Open Food Facts](https://world.openfoodfacts.org/) with standard network metadata. No photos, check-ins, or food logs are sent. Results are attributed to Open Food Facts contributors under [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Incomplete results fall back to manual entry. Clearing local storage or uninstalling can erase the diary. Use the device's own security and backup controls.

The web build loads static assets, including the barcode index on first lookup, from its hosting origin. Browser scanning needs a secure context and camera permission. Web reminders require notification permission and an open, active tab. Native builds use scheduled local notifications and Expo Camera. Test camera focus, photo permissions, and background delivery on a real device.

## Food data

The bundled public-domain [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/) extracts contain 7,793 SR Legacy foods for text search and 434,260 branded products indexed by barcode. The app also includes common serving sizes and searches names in the user's library. Coverage is US-focused and finite. Package formulas change. Verify the product and serving against its label. Missing macronutrients in source data are treated as zero.

To regenerate the catalog, download [SR Legacy April 2018](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip) and [Branded Foods April 2025](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_branded_food_csv_2025-04-24.zip), then run the following command with the ZIP paths in that order. This step is optional. The generated files are committed.

```sh
python3 scripts/catalog.py foods.zip brands.zip
```

The product index stores 100 independent gzip blocks grouped by the last two barcode digits. Each native lookup reads and inflates one block. Numeric UPC and EAN forms with extra leading zeros share an index key.

## Checks

```sh
npm run typecheck
npm test
npx expo-doctor
npx expo export --platform web
npx expo export --platform ios --platform android --output-dir dist-native
```

The tests cover the complete barcode index, calendar boundaries, scoring, serving calculations, and reminder validation. Expo exports compile JavaScript and assets. A signed store build requires native signing and provisioning.
