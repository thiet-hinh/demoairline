# Graph Report - demo_lotustudent  (2026-12-20)

## Corpus Check
- 80 files · ~92,094 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .bat 2, .css 1)

## Summary
- 408 nodes · 1814 edges · 14 communities (10 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `21c52106`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- useDemoControl
- MyLotuSocietyPage.tsx
- FlightResultsPage.tsx
- useBooking
- LotuSociety Ecosystem
- package.json
- compilerOptions
- DemoControlContext.tsx
- BookingContext.tsx
- allowBuilds

## God Nodes (most connected - your core abstractions)
1. `useDemoControl()` - 82 edges
2. `useAuth()` - 59 edges
3. `react` - 57 edges
4. `useBooking()` - 54 edges
5. `lucide-react` - 42 edges
6. `react-router-dom` - 38 edges
7. `useLotuSociety()` - 37 edges
8. `formatDateVN()` - 37 edges
9. `ROUTES` - 37 edges
10. `getTodayISO()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `VerificationStatusCard()` --calls--> `formatDateVN()`  [EXTRACTED]
  src/components/loyalty/VerificationStatusCard.tsx → src/utils/dateUtils.ts
- `DSM Studio` --semantically_similar_to--> `DSM Studio (DemoControlDrawer)`  [INFERRED] [semantically similar]
  README.md → DSM_HANDOFF_CONTEXT.md
- `Demo App HTML Shell` --semantically_similar_to--> `Vietnam Airlines UX & LotuSociety Simulation Prototype`  [INFERRED] [semantically similar]
  index.html → README.md
- `LocalStorage Persistence (vna_sim_v1_*)` --semantically_similar_to--> `LocalStorage State (vna_sim_v1_*)`  [INFERRED] [semantically similar]
  README.md → DSM_HANDOFF_CONTEXT.md
- `LotuSociates` --semantically_similar_to--> `LotuSociates`  [INFERRED] [semantically similar]
  README.md → DSM_HANDOFF_CONTEXT.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **DSM Dynamic Layout & Sidebar Extraction Architecture** — dsm_handoff_context_dsm_layout_config, dsm_handoff_context_demo_control_context, dsm_handoff_context_dsm_studio, dsm_handoff_context_vna_left_sidebar, dsm_handoff_context_vna_sidebar_menu [EXTRACTED 1.00]
- **LotuSociety Membership Programs** — dsm_handoff_context_lotusociety, dsm_handoff_context_lotustudents, dsm_handoff_context_lotusyouth, dsm_handoff_context_lotusociates [EXTRACTED 1.00]
- **Sabre VNDX Booking & Checkout Flow** — dsm_handoff_context_flight_search_widget, dsm_handoff_context_booking_context, dsm_handoff_context_booking_layout, dsm_handoff_context_flight_results_page [INFERRED 0.85]

## Communities (14 total, 4 thin omitted)

### Community 0 - "react"
Cohesion: 0.12
Nodes (27): lucide-react, react, react-router-dom, FOOTER_COLUMNS, FastTrackEnrollDrawerProps, PROGRAM_TABS, BrandLogo(), BrandLogoProps (+19 more)

### Community 1 - "useDemoControl"
Cohesion: 0.13
Nodes (40): LoginModal(), ToastContainer(), RATINGS, VnaSatisfactionFeedback(), DemoControlDrawer(), DemoDisclaimerBar(), Footer(), TopUtilityOverlay() (+32 more)

### Community 2 - "MyLotuSocietyPage.tsx"
Cohesion: 0.18
Nodes (15): CorporateOtpVerifier(), DocumentUploadVerifier(), DocumentUploadVerifierProps, OcrExtractedPayload, STANDARD_AUTO_DOCS, ACCOUNT_TIER_LABELS, SENIOR_POLICY, getStatusBadgeVN() (+7 more)

### Community 3 - "FlightResultsPage.tsx"
Cohesion: 0.11
Nodes (49): FastTrackEnrollDrawer(), ProgramQuickBookingBox(), ProgramQuickBookingBoxProps, QuickBookingTarget, AirportPopover(), AirportPopoverProps, DualPriceCalendar(), DualPriceCalendarProps (+41 more)

### Community 4 - "useBooking"
Cohesion: 0.16
Nodes (27): BookingPortalFooter(), StickyPriceSummary(), getVnaDestinationImageUrl(), BAGGAGE_OPTIONS, getSeatPriceVND(), useBooking(), BookingLayout(), BookingLayoutProps (+19 more)

### Community 5 - "LotuSociety Ecosystem"
Cohesion: 0.08
Nodes (35): AccountLayout, BookingContext, BookingLayout, DemoControlContext, dsmLayoutConfig, DSM Studio (DemoControlDrawer), FlightResultsPage, FlightSearchWidget (+27 more)

### Community 6 - "package.json"
Cohesion: 0.08
Nodes (31): dependencies, lucide-react@^0.468.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49 (+23 more)

### Community 7 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+9 more)

### Community 10 - "DemoControlContext.tsx"
Cohesion: 0.08
Nodes (40): App(), CorporateOtpVerifierProps, DSM_PRESETS, DsmLayoutState, DsmPlacements, DsmPresetId, HomepageSectionConfig, HomepageSectionId (+32 more)

### Community 11 - "BookingContext.tsx"
Cohesion: 0.09
Nodes (37): VerificationStatusCard(), VerificationStatusCardProps, PassengerModalProps, BookingContext, BookingContextValue, BookingProvider(), createDefaultBookingDraft(), FARE_TEMPLATES (+29 more)

## Knowledge Gaps
- **8 isolated node(s):** `AccountLayout`, `BookingContext`, `LotuSocietyPortalPage`, `ROUTES (routes.ts)`, `TopUtilityOverlay` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 102 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `useDemoControl`, `MyLotuSocietyPage.tsx`, `FlightResultsPage.tsx`, `useBooking`, `package.json`, `DemoControlContext.tsx`, `BookingContext.tsx`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **What connects `AccountLayout`, `BookingContext`, `LotuSocietyPortalPage` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.11690821256038647 - nodes in this community are weakly interconnected._
- **Why does `useDemoControl()` connect `useDemoControl` to `react`, `MyLotuSocietyPage.tsx`, `FlightResultsPage.tsx`, `useBooking`, `DemoControlContext.tsx`, `BookingContext.tsx`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `useDemoControl` be split into smaller, more focused modules?**
  _Cohesion score 0.13425253991291727 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `react` to `useDemoControl`, `MyLotuSocietyPage.tsx`, `FlightResultsPage.tsx`, `useBooking`, `package.json`, `BookingContext.tsx`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `FlightResultsPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11369645690111052 - nodes in this community are weakly interconnected._