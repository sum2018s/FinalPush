# DUFF — iOS-first starter app

**DUFF** stands for **Do the Uncomfortable Frequently**. It is a nature-inspired personal-growth app designed to help people build confidence, independence, discipline, open-mindedness, and adaptability through manageable everyday challenges.

## What this prototype includes
- First-run onboarding and category selection
- Five growth categories
- Sample, curated challenges
- Complete and skip/choose-another interactions
- Private reflection notes
- Basic progress overview
- Optional display name
- Local persistence using AsyncStorage (no account required)

## Requirements
- Node.js LTS
- Expo Go on an iPhone
- A computer with the project files

## Run DUFF on your iPhone
1. Install Node.js LTS from https://nodejs.org/
2. Install Expo Go from the iPhone App Store.
3. Unzip this project and open a terminal in the `DUFF` folder.
4. Run `npm install`.
5. Run `npx expo start`.
6. Make sure your iPhone and computer are on the same Wi-Fi network.
7. Scan the QR code using the iPhone Camera app and open it in Expo Go.

If the network blocks local connections, try `npx expo start --tunnel`.

## Prototype notes
- This is a starter prototype, not a published App Store app.
- Progress is saved locally on the device. There is no cloud sync or account system yet.
- The challenge list is curated sample content. AI recommendations and community features are not implemented yet.
- The current challenge picker cycles through available sample challenges; a production daily scheduler and adaptive recommendation engine are future work.
- Challenges should remain optional, age-appropriate, and safe. Users should always be able to skip or substitute a challenge.
- Before public release, add privacy disclosures, accessibility testing, stronger content review, and appropriate community safeguards.

## Next development milestones
1. Add a real daily schedule so the challenge stays consistent for the day.
2. Expand the reviewed challenge library.
3. Build an adaptive recommendation engine using user feedback.
4. Add optional account sign-in and secure cloud sync.
5. Add a moderated community only after privacy and safety requirements are designed.

## App identifiers
The Expo slug is `duff-personal-growth`. The iOS and Android identifiers currently use the placeholder `com.yourname.duff`; replace `yourname` with a unique identifier before preparing a store build.
