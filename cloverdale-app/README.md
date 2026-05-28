# NutriTown draft app

A first-pass iOS-only Expo / React Native prototype for a nutrition diary that powers a cozy town-builder.

## What is included

- Onboarding: name, age, height, weight, biological sex
- Proposed calorie/protein/carb/fat goals using a simple BMR estimate
- Goal adjustment screen with calorie limits
- Bottom nav: Diary / Town / Account
- Diary screen with Breakfast, Lunch, Supper, Snacks and Drinks
- Food search from a local mock food database
- Add/edit/delete diary entries by date
- Basic nutrition score and credit claim flow
- Town screen with a 16 x 12 tile map
- iOS zoom support on the town map via `ScrollView` zooming
- Item menu, credit wallet, affordability greying
- Build confirmation flow
- Place items on the map
- Long-press placed items to move or delete
- Deleting items returns them to stored inventory
- Local persistence using AsyncStorage

## Run locally

```bash
npm install
npm run ios
```

Or start the dev server manually:

```bash
npm start
```

Then press `i` to open the iOS simulator.

## Requirements

- macOS for the iOS Simulator
- Xcode installed
- Node.js installed
- Expo CLI will be run through npm scripts

## Notes

This is a prototype. The food database is local mock data, not a real nutrition API yet. The game map is deliberately implemented as React Native UI rather than a game engine, which keeps it close to normal web/app development.

The key product choice in this draft: if a user updates their diary and their nutrition score gets worse, credits are **not clawed back**. Instead, they simply cannot claim as many additional daily credits. This avoids making the app feel punitive or causing town progress to disappear because of honest diary edits.

## Suggested next upgrades

1. Add a real food database API.
2. Add barcode scanning.
3. Add proper nutrient goals beyond macros.
4. Replace emoji art with pixel/isometric sprites.
5. Add decay events for inactivity: weeds, cracked paths, dimmed buildings.
6. Add character placement and simple animations.
7. Add unit tests for scoring, inventory and map placement logic.
