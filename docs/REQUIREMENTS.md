# Citizens of the Reef: requirements log

Owner: Brian D'Souza. Started Mon 7 Dec 2026 (Melbourne time).
Status: MVP in progress. Newest requests last.

## Hard rules

- Real Great Barrier Reef survey imagery and expert labels. Licence checked and credited. Do not invent condition figures.
- Demo data is allowed only where it is labelled Demo in the UI.
- Web app. Australian English. No em dashes.
- Answers stay on the device for this MVP (`localStorage`). No secrets in the repo.

## Requests

1. Fast casual game that labels GBR photos and scores accuracy.
2. Capture moment for a correct rare label, Reefdex, rarity from real frequencies. Captures only when the label is accurate.
3. Live GBR map with real survey coordinates, heat, fog, and capture pins.
4. Several people can share a leaderboard later. Nickname identity. This MVP stores progress on the device.
5. Research export and an impact screen that uses real counts from this device.
6. Mastery per class, practice, a certification test, and a profile chart.
7. Streaks, goals, a return recap, quality over speed, and a stats view. No guilt copy and no timers.
8. Community: profiles, mentor matching, and a simulated 15-minute chat. Demo people are labelled Demo.
9. Reefs that need labels, using Seaview cover figures with a date and source. Spread play across regions.
10. Points are the currency. Rank uses points earned. The store cannot buy rank.
11. Simulated reward store and a research pledge. No payments or shipping.
12. Multiple choice. Keys 1 to 4, plus Not sure.
13. Accessibility basics: labels, contrast, focus, reduced motion, sound off by default.
14. This file is the source of truth.
15. Zoom the photo on the point, dim the surroundings, and mark the point with a ring and a plus. Full photo and zoom controls. A text description of where the point sits.
16. Play starts immediately. Rounds are about 10 points. Short lines of copy. No timers.
17. iPhone frame on a wide screen, full screen on a phone, installable web app. No Apple logos.
18. iOS dark appearance: system font, large type, tab bar, grouped lists.
19. Hackathon MVP: ship a working slice, then fill the other screens.
20. Push the code to GitHub for another engineer. Skip a live Vercel deploy for now.
21. Badges, including First Match, and tiered badges with a shape and a label, not colour alone.
22. The four answers are coral growth forms: Branching, Plating, Mounding, and Other coral. Each has a shape icon. Expert Seaview codes map only when the label states the shape. Non-coral points are left out of this mode. Thin forms may repeat a real expert point marked Demo.
23. Push the working app to github.com/thehivegremlinforce/citizensofthereef.
24. Official brand: Abyss #103553 and Deep Sea #02253B backgrounds, Highlight Blue #43B8DF accent, Silvertip and Highlight Pink only as secondary accents. White horizontal logo in the header, white stacked logo on the splash. Termina if installed, otherwise Unbounded, with Open Sans for body. Official photos with photographer credits. Do not use the Brand Stream graphic or the Citizens Gateway artwork.
25. Reef picking. A chip on Play shows where you are labelling and opens a sheet of playable reefs with need and the points multiplier. Defaults are "Reef that needs help most" and "Surprise me". The choice is stored on the device. Tapping a map pin opens a sheet with the site, coral cover, need, and Label here, or No photos yet. The help list must not clip its Label buttons.
26. Reward store tours, clearly simulated: Reef snorkel day trip (3000 points), Glass-bottom boat tour (2000 points), Join a Great Reef Census dive (5000 points). Use official photos and credits. The research pledge must be fully visible.
27. On Play, replace the crosshair with a highlighted region: a soft rounded outline about 12 to 18% of the photo, Highlight Blue with a subtle glow. Dim the rest of the photo but keep it visible. The prompt is "What's in the highlighted area?". The outline must show on light and dark coral, and it must not animate when reduced motion is on.
28. The map heat uses a viridis-style gradient from deep blue through cyan and green to yellow, with a legend from "fewer labels" to "more labels".
29. On desktop, the page behind the iPhone frame is plain black (#000). No photo, gradient, or overlay there. The white logo and side text stay. Inside the phone, the brand navy stays. Photos may still appear on cards inside the app.
31. The extra answer is exactly "I don't know", with a question-mark icon. It scores 0, does not break a streak, and moves on. Keep the 5 key. Update the accessible name and any copy that said "Not sure".
32. Map heat uses classic heat colours on the heatmap layer itself: transparent, then green #2ECC71, yellow #F1C40F, orange #E67E22, red #E74C3C. Radius and opacity must be high enough to read on the dark map. The legend matches, from fewer labels (green) to more labels (red). Keep the text legend and the site list so colour is not the only cue.
33. In-app surfaces are a calm near-black: base #0B0F13, cards #151B21, sheets #1C242C, hairlines rgba(255,255,255,0.08). Navy is only a subtle accent. Highlight Blue stays for buttons and the tint. Text is #F2F5F7 and secondary #9AA6B2. The desktop page behind the phone stays pure black.
34. Players can add their own reef photos on this device only. A plus on Play and a card on Profile open a file input that offers the camera or library. They preview the photo, pick a known reef or "Other / I'm not sure", add an optional note, then tap the spot and choose a growth form or "I don't know". Images are stored downscaled in IndexedDB. Profile lists them as "Awaiting expert check (demo)", with delete. First upload awards a Contributor bonus and a First Upload badge. A pin is added at the chosen reef. Copy says photos stay on this device and to only upload photos you took.
35. The "I don't know" button is red (#C62828) with white text and icon. Contrast of white on that red is above 4.5:1. Focus ring and the 5 key stay. It remains unpenalised.
36. The app starts on the Map, and the journey flows from there. After the splash, and for returning players who open the app with no route, land on the Map tab. Tab order is Map, Play, Reefdex, Community, Profile. The map opens framed on the Great Barrier Reef, with the heat layer and white pins for reefs you can label, plus the prompt "Tap a reef to start labelling". A pin opens the sheet, and "Label here" sets that reef and switches to Play. Play keeps the reef chooser chip and adds Change reef, which returns to the map. After a round, offer Back to map so the labels just added can show on the heat.
37. Each reef has a Join the community card, labelled Demo data. It appears on the map pin sheet and on a reef community page opened from that sheet or from the reef chooser. The page shows a sample member count, about blurb, a local group leader with initials, upcoming sample events, recent sample posts, a top labellers list, reef facts using the survey region and hard coral cover, and placeholder More info text. Join toggles to Joined and is stored in localStorage. The reef is listed under Profile, My communities, and the first join awards the Reef Local badge. Joined reefs get a subtle ring on the map. Sample people, posts, events and threats are generated for every survey site and are not real.
