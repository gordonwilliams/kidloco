# KidLoco — Verified embeddable driver's-view routes

Researched/verified 2026-12-31 (AEDT). Method: YouTube oEmbed endpoint
`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json`
— HTTP 200 = embeddable at time of check, and returns title/author below.
No video was downloaded or copied. Embed only, via the official YouTube player.

## Compliance notes (apply to every route)

- Nothing overlaid on the player; KidLoco controls/desk sit completely outside it.
- Player title/controls remain visible; no seek-loops or artificial reload tricks.
- Credit creator + channel link visibly outside the player on each route screen.
- oEmbed 200 means embedding is currently allowed by the uploader; it is not a
  licence/consent beyond that. Only Barrie's route has explicit consent on record.
  Re-check oEmbed periodically; if a video returns 401/403, drop the route.
- `estimated: true` timestamps MUST be calibrated by watching the embed before
  shipping stop logic. Chapter-derived timestamps are from the video description.

## Routes (8)

| # | Route (country) | Video ID | Creator / channel | oEmbed | Duration known | Kid section (video time) | Stops in section |
|---|---|---|---|---|---|---|---|
| 1 | Blue Mountains V-Set, Katoomba→Lawson (AU) | `MqE3WeD1vMg` | Train Spotting with Barrie — youtube.com/@trainspottingwithbarrie | 200 | ≥71:23 (full Lithgow→Glenbrook) | 53:23–71:23 @2× ≈9 min | Katoomba 53:23, Leura 57:05, Wentworth Falls 62:53, Bullaburra 68:29, Lawson 71:23 (supplied, trusted) |
| 2 | Puffing Billy steam, Belgrave→Menzies Creek (AU) | `FB5cEYYvvnE` | Driver667 — youtube.com/@driver667 | 200 | unknown (full Belgrave→Gembrook) | ~0:30–~26:00 est. @3× ≈8.5 min | Belgrave, Selby (Monbulk Creek trestle), Menzies Creek — ALL estimated, calibrate |
| 3 | Glacier Express / Albula, St. Moritz→Bever (Switzerland) | `DmUpuhW5sUs` | Rail Relaxation — youtube.com/@RailRelaxation | 200 | 1:53:56 drive time (St. Moritz→Chur) | 03:45–14:00 @1× ≈10 min | St. Moritz 03:45, Celerina 07:07, Samedan 09:56, Bever 13:29 (description chapters) |
| 4 | Hakone Tozan mountain railway, Kowakidani→Gora (Japan) | `9V8IAiuyjUE` | HKASAMA — youtube.com/@HKASAMA | 200 | ≥45:13 (Hakone-Yumoto→Gora) | 36:35–45:30 @1× ≈9 min | Kowakidani 36:35, Chokoku-no-Mori 41:37, Gora 45:13 (description timeline) |
| 5 | Spa Valley Railway steam, Eridge→High Rocks (UK) | `Bx6w9NayDR0` | Spa Valley Spotter — youtube.com/@spavalleyspotter | 200 | ≥21:00 (Eridge→Tunbridge Wells West) | 00:00–15:20 @1.75× ≈8.75 min | Eridge 00:00, Groombridge 07:00, High Rocks 14:50 pass (description chapters) |
| 6 | White Pass & Yukon, Tunnel Mountain→Summit (US/Canada) | `tUl5VVveGEM` | DJ Hammers Transport — youtube.com/@DJHTransport | 200 | ≥3:38:10 (Skagway→Carcross) | 54:00–68:30 @1.5× ≈9.7 min | Tunnel Mountain 54:00*, Abandoned Bridge 62:46*, White Pass Summit 68:00* (*landmarks, description timestamps) |
| 7 | Durango & Silverton steam, Rockwood→Tacoma (USA) | `W7U0opD9fXw` | 7idea Productions — youtube.com/@7ideaproductions | 200 | ≥2:56:44 (Durango→Silverton) | 48:50–73:05 @2.5× ≈9.7 min | Rockwood 48:50, High Line 52:37*, High Bridge 66:52*, Tacoma 72:35 (description chapters; *landmarks) |
| 8 | TranzAlpine, Springfield→Arthur's Pass / Waimakariri Gorge (NZ) | `GxIjoeD0rgw` | Timsvideochannel1 — youtube.com/@Timsvideochannel1 | 200 | unknown | 00:00–10:00 placeholder @1× | Springfield, Cass, Arthur's Pass — ALL estimated, calibrate (no chapters in description) |

Titles (oEmbed): 1 "Drivers View - Last Weeks V-Set Service – Lithgow to Glenbrook
-Ten Tunnels - Blue Mountains"; 2 "Drivers eye view, Belgrave to Gembrook, May 2024";
3 "Cab Ride Glacier Express St. Moritz - Chur (Rhaetian Railway, April 2025,
Switzerland) 4K"; 4 Hakone Tozan Allegra Hakone-Yumoto→Gora front view (Japanese title);
5 "Driver's Eye View - Spa Valley Railway - Eridge to Tunbridge Wells West - 34053
'303 Squadron'"; 6 "Driver's View: White Pass & Yukon Railway | Climbing the Mountains
to Carcross!"; 7 "Durango and Silverton Cab Ride [Natural Train Sounds - No Narration]";
8 "Part 2 - New TranzAlpine 2014 – Now the Scenery gets really interesting -
Waimakariri Gorge".

## Reserves (also oEmbed 200, verified same day)

- Bernina Express snow, Bernina Lagalb→Cavaglia (CH): `zzm195ra51k`, AKSense - Zurich
  (@AKSense). Chapters: Bernina Lagalb 00:01, Ospizio Bernina 07:08, Alp Grüm 15:16,
  Cavaglia 27:55. Section 00:01–15:45 @1.5×. Good winter swap for route 3.
- Vale of Rheidol steam, Aberystwyth→Devil's Bridge (Wales, UK): `7HnZJl6nxy4`,
  New Junction (@newjunction). No chapters found — timestamps estimated/calibrate.
- Llangollen Railway steam, Corwen→Llangollen (Wales, UK): `fMBy3QCwiTE`,
  Timsvideochannel1. Chapters: Corwen 01:39, Carrog 09:24, Glyndyfrdwy 16:20,
  Berwyn 29:52, Llangollen 37:11.
- Hakone Tozan alternate (JP): `IVu66EdOcaQ`, HAMA CRAFT (@14ikesan), Hakone-Yumoto→Gora.
- TranzAlpine Part 3, Arthur's Pass→Greymouth (NZ): `P-87UGQeK2E`, Timsvideochannel1.

## Rejected / not found

- CP Mountain Sub / Rocky Mountaineer cab ride (Canada) `2eclM1XybZg`: oEmbed **401**
  — embedding disabled. Do not use.
- India (Darjeeling Himalayan / Nilgiri): searched; results were vlogs, lineside or
  passenger-window videos, no clean continuous driver's-view embed found. Not forced.

## JSON-ready route data

```json
[
  {"id":"blue-mountains","name":"Blue Mountains V-Set","country":"Australia","videoId":"MqE3WeD1vMg","creator":"Train Spotting with Barrie","channelUrl":"https://www.youtube.com/@trainspottingwithbarrie","consent":"explicit","oembed":200,"startSec":3203,"endSec":4283,"suggestedRate":2,"stops":[{"name":"Katoomba","tSec":3203,"estimated":false},{"name":"Leura","tSec":3425,"estimated":false},{"name":"Wentworth Falls","tSec":3773,"estimated":false},{"name":"Bullaburra","tSec":4109,"estimated":false},{"name":"Lawson","tSec":4283,"estimated":false}]},
  {"id":"puffing-billy","name":"Puffing Billy Steam","country":"Australia","videoId":"FB5cEYYvvnE","creator":"Driver667","channelUrl":"https://www.youtube.com/@driver667","consent":"embed-allowed-only","oembed":200,"startSec":30,"endSec":1560,"suggestedRate":3,"stops":[{"name":"Belgrave","tSec":30,"estimated":true},{"name":"Selby","tSec":480,"estimated":true},{"name":"Menzies Creek","tSec":1500,"estimated":true}]},
  {"id":"glacier-express","name":"Glacier Express, Swiss Alps","country":"Switzerland","videoId":"DmUpuhW5sUs","creator":"Rail Relaxation","channelUrl":"https://www.youtube.com/@RailRelaxation","consent":"embed-allowed-only","oembed":200,"startSec":225,"endSec":840,"suggestedRate":1,"stops":[{"name":"St. Moritz","tSec":225,"estimated":false},{"name":"Celerina","tSec":427,"estimated":false},{"name":"Samedan","tSec":596,"estimated":false},{"name":"Bever","tSec":809,"estimated":false}]},
  {"id":"hakone","name":"Hakone Mountain Railway","country":"Japan","videoId":"9V8IAiuyjUE","creator":"HKASAMA","channelUrl":"https://www.youtube.com/@HKASAMA","consent":"embed-allowed-only","oembed":200,"startSec":2195,"endSec":2730,"suggestedRate":1,"stops":[{"name":"Kowakidani","tSec":2195,"estimated":false},{"name":"Chokoku-no-Mori","tSec":2497,"estimated":false},{"name":"Gora","tSec":2713,"estimated":false}]},
  {"id":"spa-valley","name":"Spa Valley Steam","country":"United Kingdom","videoId":"Bx6w9NayDR0","creator":"Spa Valley Spotter","channelUrl":"https://www.youtube.com/@spavalleyspotter","consent":"embed-allowed-only","oembed":200,"startSec":0,"endSec":920,"suggestedRate":1.75,"stops":[{"name":"Eridge","tSec":0,"estimated":false},{"name":"Groombridge","tSec":420,"estimated":false},{"name":"High Rocks","tSec":890,"estimated":false}]},
  {"id":"white-pass","name":"White Pass & Yukon","country":"USA/Canada","videoId":"tUl5VVveGEM","creator":"DJ Hammers Transport","channelUrl":"https://www.youtube.com/@DJHTransport","consent":"embed-allowed-only","oembed":200,"startSec":3240,"endSec":4110,"suggestedRate":1.5,"stops":[{"name":"Tunnel Mountain","tSec":3240,"estimated":false},{"name":"Abandoned Bridge","tSec":3766,"estimated":false},{"name":"White Pass Summit","tSec":4080,"estimated":false}]},
  {"id":"durango","name":"Durango & Silverton Steam","country":"USA","videoId":"W7U0opD9fXw","creator":"7idea Productions","channelUrl":"https://www.youtube.com/@7ideaproductions","consent":"embed-allowed-only","oembed":200,"startSec":2930,"endSec":4385,"suggestedRate":2.5,"stops":[{"name":"Rockwood","tSec":2930,"estimated":false},{"name":"High Line","tSec":3157,"estimated":false},{"name":"High Bridge","tSec":4012,"estimated":false},{"name":"Tacoma","tSec":4355,"estimated":false}]},
  {"id":"tranzalpine","name":"TranzAlpine, Southern Alps","country":"New Zealand","videoId":"GxIjoeD0rgw","creator":"Timsvideochannel1","channelUrl":"https://www.youtube.com/@Timsvideochannel1","consent":"embed-allowed-only","oembed":200,"startSec":0,"endSec":600,"suggestedRate":1,"stops":[{"name":"Springfield","tSec":0,"estimated":true},{"name":"Cass","tSec":300,"estimated":true},{"name":"Arthur's Pass","tSec":570,"estimated":true}]}
]
```
