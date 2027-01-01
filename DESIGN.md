# ShelfLife design

Figma file: https://www.figma.com/design/DknPgpDtSEMzIPFi8A3xr9 (Tokens & Components page plus one frame per screen: Welcome gate, Shelf, Add item, Coach, History, Settings, Help.)

## Identity

Warm pantry shelf. Warm cream ground (#FBF4E5), deep tomato (#C9341E) as the one strong theme color, olive (#5D6D2F) as the quiet second tone, amber for the this week band. Bricolage Grotesque display type. This is deliberately unlike the previous app (night indigo staircase, Outfit, top segmented pill): ShelfLife is light, warm, and kitchen first.

- Navigation: flat labeled bottom dock, full width, warm paper with a tomato top edge and a dot under the active label. Five tabs: Shelf, Add, Coach, History, Settings.
- Hero: a big urgency countdown ring showing days to the nearest expiry, beside waste saved, donated and act now counters in a frosted glass card.
- Cards: warm paper shelf rows with a colored left spine per urgency band and a tomato shelf edge on house cards. Radius 28, glass two layer structure for frosted surfaces.
- Buttons: fully round pills, tomato gradient primary with glow, olive secondary tone, spring press to 0.95 with haptics. Chips pop when selected.
- Pull to refresh: original jar lid motif. The lid twists and the jar fills with olive preserves as you pull; on web the same motif wires to a Refresh shelf button.
- Motion: Reanimated springs, staggered rises on shelf rows, no linear fades.

## Responsive

Breakpoints in `lib/theme.ts`: under 600 compact phones (360, 390, 430), 600 to 840 foldable folded, 840 to 1280 tablet and foldable unfolded with a two pane shelf (hero and actions left, use first list right), 1280 and up desktop with a centered shell. Tap targets stay at least 44px, no horizontal scrolling.

## Per screen quality and distinctness

Scores are honest self checks against the shared premium rules and against the previous app.

| Screen | Quality | Distinctness | Notes |
| --- | --- | --- | --- |
| Welcome | 8/10 | 9/10 | Cream gradient, jar mark, huge Bricolage headline, four account options exactly. |
| Shelf (home) | 9/10 | 9/10 | Countdown ring hero, band filter chips, spine colored shelf rows, waste saved counter. Nothing like a staircase ladder. |
| Add item | 8/10 | 8/10 | Category and location chips, quick expiry chips, quantity stepper, opened toggle with donate hint. |
| Coach | 8/10 | 8/10 | Three ask modes, DEMO or LIVE source pill, plain words answer with tips. |
| History | 7/10 | 8/10 | Waste saved summary on top, newest first entries, clear control. |
| Settings | 8/10 | 8/10 | Profile, avatar, sign in method, demo toggle, history and help entry points. |
| Help | 8/10 | 8/10 | Five band cards with live pills, donate window and counter explained. |

## Flow

Welcome gate on every open for signed out, non guest users. Guest is per visit only. Shelf is home; Add, Coach, History and Settings sit in the dock; Help opens from Settings. Resolving an item shows feedback in place (notice line plus counter change), and history records every action.
