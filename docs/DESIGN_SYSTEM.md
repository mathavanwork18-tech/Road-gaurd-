# RoadGuard India — Design System

## 1. Color Tokens

| Token Name | Hex Code | Role |
|---|---|---|
| Primary Navy | `#102A46` | Dominant brand color, header surfaces, primary buttons |
| Navy Dark | `#0B1C2E` | Deep background gradient base |
| Secondary Green | `#078A32` | Verified status, police action confirms, safety icons |
| Accent Orange | `#F58220` | Hazard alerts, warning indicators, action buttons |
| Light Surface | `#F5F7FA` | Main application background |
| Pure White | `#FFFFFF` | Card surface and modals |
| Text Primary | `#17212B` | Headings and high-contrast labels |
| Text Muted | `#667085` | Subtitles, hints, timestamps |
| Error Red | `#D92D20` | Rejections, high severity alerts |

## 2. Typography

- **English**: `Inter`, system-ui, sans-serif
- **Tamil**: `Noto Sans Tamil`, `Inter`
- **Hindi**: `Noto Sans Devanagari`, `Inter`

## 3. Micro-Interactions & Tap Feedback

- **Scale Press**: All clickable buttons feature `.active-press` scale transition (`transform: scale(0.97)` on active).
- **2-Second Splash**: Dedicated `SplashScreen` with progress bar animating from 0% to 100% over 2000 milliseconds, followed by a smooth `0.35s` fade-out.
- **Card Hover Elevation**: Cards subtly lift on desktop hover (`box-shadow: 0 8px 16px -2px rgba(16, 42, 70, 0.08)`).
- **Minimum Touch Targets**: All clickable buttons maintain at least `44px` height (`min-h-[2.75rem]`) adhering to mobile accessibility standards.
