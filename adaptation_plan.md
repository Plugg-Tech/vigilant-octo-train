20-PHASE ADAPTATION PLAN
Phase 1: Splash Screen — Animated Brand Intro
Goal: Create a 2-3 second animated splash that establishes brand identity.
Design:
- Background: Forest green #053525
- Center: Plugg logo (text or icon) — fades in with scale animation
- Below logo: Tagline "Get anything done." fades in
- Subtle animated element: A tool/wrench icon that rotates or a checkmark that draws itself
- Transition: Smooth fade to welcome screen
Technical:
- Use expo-splash-screen for initial load
- After fonts load, show custom animated splash component
- Use react-native-reanimated for spring animations
- 2-3 second total duration
Files: New components/SplashScreen.tsx

Phase 2: Welcome/Landing Screen — No-Scroll Hero
Goal: Create a single-screen, no-scroll landing that sells the value proposition instantly.
Design:
- Background: Clean white with subtle geometric pattern (dots or waves)
- Top: Plugg logo (bold, large)
- Hero headline: 3 rotating lines in Nigerian languages:
- "Wetin you need?" (Pidgin)
- "Ki lo fe?" (Yoruba)
- "Kuna buƙata?" (Hausa)
- "Kedu ihe ọchịchị?" (Igbo)
- "What do you need?" (English)
- Subheadline: "Find verified pros near you. Pay securely. Get it done."
- Illustration: Custom illustration of a Nigerian worker with tools (centered, large)
- 3-step explainer: Numbered circles with text
1. Describe what you need
2. Get matched with verified pros
3. Pay securely, rate when done
- CTAs:
- "Post a Task" — orange, pill-shaped, full-width
- "Become a Pro" — green outline, pill-shaped, full-width
- Footer: "Already have an account? Log In" + "Browse as Guest"
Technical:
- ScrollView with showsVerticalScrollIndicator={false}
- Animated headline rotation (useEffect + interval)
- Spring animations on CTA press
- Haptic feedback on button press
Files: Rewrite app/(auth)/welcome.tsx

Phase 3: Illustration Library
Goal: Create a set of custom SVG illustrations for all key screens.
Illustrations needed:
 1. Worker with tools — Male/female Nigerian worker holding wrench/hammer
 2. Location pin with map — Stylized map pin with Nigerian city silhouette
 3. Secure payment — Shield with checkmark, green/gold colors
 4. Success celebration — Person with thumbs up, confetti
 5. Empty orders — Person looking at phone, questioning
 6. Empty wallet — Piggy bank or wallet icon
 7. No pros — Person with tools, waiting
 8. Chat bubbles — Two people chatting
 9. Rating stars — Golden stars with hand giving thumbs up
10. Category icons — One per service category (plumbing, electrical, etc.)
Style: Clean, modern, Nigerian context (brown skin tones, local clothing), consistent line weight, brand colors
Files: New components/Illustrations.tsx

Phase 4: Onboarding Client — Illustrated Steps
Goal: Replace icon-based onboarding with illustrated, cultural steps.
Design:
- Background: White with subtle colored accent per step
- Progress: Animated step indicator (not just dots)
- Active: Green circle with number
- Completed: Green circle with checkmark
- Upcoming: Gray outline circle
- Step 1: "Find pros near you"
- Illustration: Person with location pin + map
- Headline: "Where you dey?"
- Description: "We use your location to match you with the best pros in your area."
- Step 2: "Book in seconds"
- Illustration: Person tapping phone with pro arriving
- Headline: "Sharp sharp!"
- Description: "Describe your job, pick a time, and get matched instantly."
- Step 3: "Pay securely"
- Illustration: Shield with checkmark + Naira symbol
- Headline: "Your money dey safe"
- Description: "Payment held in escrow until the job is done to your satisfaction."
- CTAs:
- "Next" — orange, pill-shaped
- "Skip" — ghost button
- Final step: "Get Started" — orange, prominent
Technical:
- Animated step transitions (slide left/right)
- Illustration fade-in per step
- Spring animations on step change
- Haptic feedback on step advance
Files: Rewrite app/(auth)/onboarding-client.tsx

Phase 5: Onboarding Pro — Illustrated Steps
Goal: Make pro onboarding feel empowering and exciting.
Design:
- Step 1: "What's your skill?"
- Illustration: Person with toolbox, smiling
- Headline: "Wetin you sabi?"
- Category chips: Image-backed (not just text)
- Each chip: Small illustration + category name
- Step 2: "Set your rates"
- Illustration: Person with Naira sign, confident
- Headline: "How much you dey charge?"
- Rate input: Large, centered, with Naira symbol
- "You can change this anytime" hint
- Step 3: "Get verified"
- Illustration: Person with ID card, verified badge
- Headline: "Show say you be real"
- ID upload area with camera icon
- "Builds trust with clients" hint
Files: Rewrite app/(auth)/onboarding-pro.tsx

Phase 6: Role Selection Screen
Goal: Make role selection feel like a choice, not a gate.
Design:
- Background: White with subtle pattern
- Headline: "How you wan use Plugg?"
- Two large cards:
- Client card:
- Illustration: Person holding phone, ordering
- "I need work done"
- "Post tasks, find pros, get it done"
- Pro card:
- Illustration: Person with tools, earning
- "I want to earn"
- "Offer services, get bookings, earn money"
- Cards: White, 16px radius, subtle shadow, colored left border (green for client, orange for pro)
- Tap to select: Card scales slightly, border turns color
- "Continue" button: Appears after selection
- "Browse as guest" link: Below cards
Files: Rewrite app/(auth)/role-select.tsx

Phase 7: Sign-Up Screen Redesign
Goal: Make sign-up feel fast and low-friction.
Design:
- Headline: "Create your account"
- Subheadline: "Takes less than a minute"
- Form:
- Full name input (with person icon)
- Email input (with email icon)
- Phone input (with phone icon, +234 prefix)
- Password input (with lock icon, show/hide toggle)
- Social login:
- "Or continue with" divider
- Google button (white, Google logo)
- Apple button (black, Apple logo)
- CTA: "Create Account" — orange, pill-shaped
- Footer: "Already have an account? Log In"
- Illustration: Small illustration in header area
Files: Rewrite app/(auth)/sign-up.tsx

Phase 8: Sign-In Screen Redesign
Goal: Make sign-in feel secure and simple.
Design:
- Headline: "Welcome back."
- Subheadline: "Log in to your account"
- Form:
- Email input
- Password input (show/hide toggle)
- "Forgot Password?" link
- Social login:
- "Or continue with" divider
- Google button
- Apple button
- CTA: "Log In" — orange, pill-shaped
- Footer: "Don't have an account? Sign Up"
- Illustration: Small illustration in header
Files: Rewrite app/(auth)/sign-in.tsx

Phase 9: Profile Setup Screen Redesign
Goal: Make profile setup feel quick and personal.
Design:
- Headline: "Complete your profile"
- Subheadline: "Just a few details to get started"
- Avatar:
- Large circle (88px) with camera icon
- "Add Photo" text below
- Tap to pick from gallery
- Form:
- Full name input
- Phone number input
- Location picker (tap to open map)
- CTA: "Continue" — orange, full-width
- "Do This Later" link: Below CTA
- Illustration: Small person icon in header
Files: Rewrite app/(auth)/profile-setup.tsx

Phase 10: Location Gate Screen Redesign
Goal: Make location setting feel like a feature, not a barrier.
Design:
- Background: White with subtle map pattern
- Illustration: Large map illustration with pin (from Phase 3)
- Headline: "Where you dey?"
- Subheadline: "Make we show you nearby pros"
- Location picker:
- Large, prominent button: "Use My Current Location"
- Green background, location icon
- "Or search manually" link
- Map preview: Small map thumbnail showing detected location
- Address display: Detected address text
- CTA: "Confirm Location" — orange, full-width
- "Skip for now" link: Below CTA
Files: Rewrite app/(screens)/location.tsx entry point

Phase 11: Tab Bar Redesign
Goal: Make tab bar feel modern and branded.
Design:
- Background: White with top border (subtle shadow)
- Active tab: Orange color, filled icon, bold label
- Inactive tab: Gray color, outline icon, regular label
- Icons: Custom SVG (already have these)
- Labels: 10px font size, bold when active
- Safe area: Proper bottom padding
Files: Update app/(client)/_layout.tsx + app/(pro)/_layout.tsx

Phase 12: Header Redesign
Goal: Make headers feel branded and functional.
Design:
- Background: White (no color)
- Left: Location picker (bold tag style) OR back button
- Right: Notification bell with badge + profile avatar
- Shadow: Subtle bottom shadow
- Height: 56px content + safe area
Files: Update header components across screens

Phase 13: Empty States — Illustrated
Goal: Make all empty states feel helpful and branded.
Design:
- Component: EmptyState with illustration, headline, description, CTA
- Variants:
- No orders: "You never order before? Start now!" + illustration
- No notifications: "Nothing here yet." + illustration
- No conversations: "No messages yet." + illustration
- No search results: "No results found." + illustration
- Empty wallet: "Your wallet don empty. Fund am!" + illustration
- No pros: "No pros in your area yet." + illustration
Files: New components/EmptyState.tsx + apply everywhere

Phase 14: Success & Celebration Screens
Goal: Make success moments feel rewarding.
Design:
- Booking confirmed:
- Full-screen green background
- Animated checkmark (spring)
- "E don set!" headline
- "Your pro dey on the way" description
- Confetti animation (optional)
- Haptic: Success pattern
- Payment successful:
- Similar celebration
- Amount displayed prominently
- "Payment received" text
- Order completed:
- "Well done!" headline
- "Rate your experience" prompt
- Star rating component
Files: Update app/(screens)/booking-confirmation.tsx + new success components

Phase 15: Rating & Review Screen Redesign
Goal: Make rating feel impactful and personal.
Design:
- Headline: "How was your experience?"
- Pro info: Avatar, name, service
- Star rating: Large golden stars (tap to rate)
- Comment input: Text area with placeholder "Tell us about your experience"
- Tags: Quick-select tags ("Punctual", "Professional", "Quality work", "Would recommend")
- CTA: "Submit Review" — orange
- Illustration: Person with stars
Files: Rewrite app/(screens)/review/[orderId].tsx

Phase 16: Chat Screen Redesign
Goal: Make chat feel modern and engaging.
Design:
- Header: Pro avatar + name + online status
- Bubbles:
- Sent: Green background, white text, rounded (16px top-right, 4px bottom-right)
- Received: Gray background, dark text, rounded (16px top-left, 4px bottom-left)
- Timestamp below (small, gray)
- Read receipt (double check, blue)
- Input area:
- Text input (pill-shaped)
- Camera button
- Send button (green, circular)
- Typing indicator: Three bouncing dots
- Image messages: Thumbnail with preview
Files: Rewrite app/(screens)/chat/[id].tsx

Phase 17: Order Detail Screen Redesign
Goal: Make order detail feel informative and reassuring.
Design:
- Status hero: Large status badge + message
- Progress timeline: Vertical steps with colored indicators
- Pro info card: Avatar, name, rating, "Contact" button
- Order details card: Description, photos, date/time
- Payment card: Amount, method, status
- Action buttons: Chat, Cancel, Review (context-dependent)
Files: Rewrite app/(screens)/order/[id].tsx

Phase 18: Motion & Micro-interactions
Goal: Add polish with smooth animations everywhere.
Work:
- Button press: Scale 0.97 + haptic
- Screen transitions: Slide from right (300ms)
- Card press: Scale 0.98 + shadow increase
- Loading: Branded skeleton screens
- Pull-to-refresh: Custom animation
- Success: Checkmark draw animation
- Step advance: Slide transition
Files: Update lib/animations.ts + apply across all screens

Phase 19: Cultural Copy Pass
Goal: Add Nigerian Pidgin/cultural copy to all key screens.
Copy map:
- Welcome: "Wetin you need?" → "What do you need?"
- Onboarding: "Sharp sharp!" → "Quick quick!"
- Payment: "Your money dey safe" → "Your money is safe"
- Success: "E don set!" → "It's ready!"
- Empty wallet: "Your wallet don empty" → "Your wallet is empty"
- Empty orders: "You never order before?" → "Haven't ordered yet?"
- Location: "Where you dey?" → "Where are you?"
- Profile: "Show say you be real" → "Prove you're real"
Files: Update all screen text

Phase 20: Final Polish & QA
Goal: Final quality pass.
Work:
- Audit all screens for consistency
- Fix alignment, spacing, colors
- Test on multiple devices
- Fix accessibility (contrast, touch targets)
- Performance audit
- Final visual polish
Files: All files

ESTIMATED TIMELINE
Phase
1-2 (Splash + Landing)
3-5 (Illustrations + Onboarding)
6-9 (Auth screens)
10-12 (Location + Tabs + Headers)
13-17 (Feature screens)
18-19 (Motion + Copy)
20 (Polish)
