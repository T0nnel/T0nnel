# TONNEL 2027 Requirements

## Product intent
TONNEL 2027 is Tonnel's private personal operating system for planning, tracking, and reviewing financial goals, businesses, personal goals, habits, tasks, and monthly progress across January–December 2027.

## Current product slice
- Lock-first entry screen with PIN setup and unlock flow.
- First-use default PIN is `2016`; stored as a SHA-256 hash in the browser lock flow.
- Responsive dashboard shell with desktop sidebar and mobile bottom navigation.
- Home dashboard shows yearly progress, empty-state financial/personal modules, monthly planning strip, upcoming reminders, and recent activity.
- New workspace starts without prefilled financial figures or personal goals.
- Visual direction: premium, modern, calm, minimal, neutral surfaces with green growth accents, strong typography, subtle motion, light/dark-ready components.

## Core requirements to preserve
- Data should be editable, archivable, searchable, and persistent.
- Financial projected values must remain distinct from actual transactions.
- Monthly organization is central: all 12 months of 2027 are first-class.
- Financial and personal progress should be visible together without clutter.
- Authentication must protect private financial information.

## Constraints
- Use a managed Web project with server and database enabled.
- The experience must remain comfortable on small Android phones with thumb-sized controls, safe-area padding, and no horizontal page overflow.
- Native Android packaging must use a real Expo/Android build path rather than an unverified WebView wrapper.
- Prefer reusable UI primitives and shared calculations over page-specific duplication.
- Do not seed sample personal or financial records into the user's workspace.
