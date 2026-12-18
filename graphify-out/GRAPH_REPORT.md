# Graph Report - demo_lotustudent  (2026-12-19)

## Corpus Check
- 77 files · ~68,261 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: (none) 1, .css 1, .bat 1)

## Summary
- 377 nodes · 1569 edges · 10 communities (8 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 13 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Core React UI & Routing
- Booking State & Lotus Policies
- Application Shell & LotuSociety
- Homepage Search & Popovers
- Booking Summary & Modals
- DSM Docs & Architecture
- Package Dependencies Manifest
- TypeScript Compiler Config

## God Nodes (most connected - your core abstractions)
1. `useDemoControl()` - 64 edges
2. `react` - 55 edges
3. `useAuth()` - 53 edges
4. `useBooking()` - 50 edges
5. `lucide-react` - 45 edges
6. `useLotuSociety()` - 35 edges
7. `react-router-dom` - 34 edges
8. `ROUTES` - 33 edges
9. `AppRouter()` - 29 edges
10. `formatDateVN()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `VerificationStatusCard()` --calls--> `formatDateVN()`  [EXTRACTED]
  src/components/loyalty/VerificationStatusCard.tsx → src/utils/dateUtils.ts
- `LotuStudents` --semantically_similar_to--> `LotuStudents`  [INFERRED] [semantically similar]
  README.md → DSM_HANDOFF_CONTEXT.md
- `LotusYouth` --semantically_similar_to--> `LotusYouth`  [INFERRED] [semantically similar]
  README.md → DSM_HANDOFF_CONTEXT.md
- `LotuSociates` --semantically_similar_to--> `LotuSociates`  [INFERRED] [semantically similar]
  README.md → DSM_HANDOFF_CONTEXT.md
- `Senior Citizen Policy (60+)` --semantically_similar_to--> `Senior Citizen Policy (60+)`  [INFERRED] [semantically similar]
  README.md → DSM_HANDOFF_CONTEXT.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **LotuSociety Membership Programs** — dsm_handoff_context_lotusociety, dsm_handoff_context_lotustudents, dsm_handoff_context_lotusyouth, dsm_handoff_context_lotusociates [EXTRACTED 1.00]
- **DSM Dynamic Layout & Sidebar Extraction Architecture** — dsm_handoff_context_dsm_layout_config, dsm_handoff_context_demo_control_context, dsm_handoff_context_dsm_studio, dsm_handoff_context_vna_left_sidebar, dsm_handoff_context_vna_sidebar_menu [EXTRACTED 1.00]
- **Sabre VNDX Booking & Checkout Flow** — dsm_handoff_context_flight_search_widget, dsm_handoff_context_booking_context, dsm_handoff_context_booking_layout, dsm_handoff_context_flight_results_page [INFERRED 0.85]

## Communities (10 total, 2 thin omitted)

### Community 0 - "Core React UI & Routing"
Cohesion: 0.09
Nodes (47): lucide-react, react, react-router-dom, FOOTER_COLUMNS, BrandLogo(), BrandLogoProps, InfoModalContent, InfoPreviewModal() (+39 more)

### Community 1 - "Booking State & Lotus Policies"
Cohesion: 0.07
Nodes (50): VerificationStatusCard(), VerificationStatusCardProps, PassengerModalProps, ACCOUNT_TIER_LABELS, SENIOR_POLICY, BAGGAGE_OPTIONS, BookingContext, BookingContextValue (+42 more)

### Community 2 - "Application Shell & LotuSociety"
Cohesion: 0.09
Nodes (38): App(), FastTrackEnrollDrawer(), FastTrackEnrollDrawerProps, CorporateOtpVerifier(), CorporateOtpVerifierProps, DocumentUploadVerifier(), DocumentUploadVerifierProps, AuthContext (+30 more)

### Community 3 - "Homepage Search & Popovers"
Cohesion: 0.12
Nodes (39): BookingPortalFooter(), AirportPopover(), AirportPopoverProps, DualPriceCalendar(), DualPriceCalendarProps, FlightSearchWidget(), formatRecentDateShort(), RecentSearchItem (+31 more)

### Community 4 - "Booking Summary & Modals"
Cohesion: 0.19
Nodes (38): LoginModal(), StickyPriceSummary(), ToastContainer(), VnaSatisfactionFeedback(), DemoControlDrawer(), DemoDisclaimerBar(), TopUtilityOverlay(), VnaLeftSidebar() (+30 more)

### Community 5 - "DSM Docs & Architecture"
Cohesion: 0.08
Nodes (35): AccountLayout, BookingContext, BookingLayout, DemoControlContext, dsmLayoutConfig, DSM Studio (DemoControlDrawer), FlightResultsPage, FlightSearchWidget (+27 more)

### Community 6 - "Package Dependencies Manifest"
Cohesion: 0.08
Nodes (29): dependencies, lucide-react@^0.468.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49 (+21 more)

### Community 7 - "TypeScript Compiler Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+9 more)

## Knowledge Gaps
- **8 isolated node(s):** `TopUtilityOverlay`, `BookingContext`, `AccountLayout`, `LotuSocietyPortalPage`, `ROUTES (routes.ts)` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 84 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Core React UI & Routing` to `Booking State & Lotus Policies`, `Application Shell & LotuSociety`, `Homepage Search & Popovers`, `Booking Summary & Modals`, `Package Dependencies Manifest`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **What connects `TopUtilityOverlay`, `BookingContext`, `AccountLayout` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Core React UI & Routing` be split into smaller, more focused modules?**
  _Cohesion score 0.0887719298245614 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Core React UI & Routing` to `Booking State & Lotus Policies`, `Application Shell & LotuSociety`, `Homepage Search & Popovers`, `Booking Summary & Modals`, `Package Dependencies Manifest`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Booking State & Lotus Policies` be split into smaller, more focused modules?**
  _Cohesion score 0.06927551560021153 - nodes in this community are weakly interconnected._
- **Why does `useDemoControl()` connect `Booking Summary & Modals` to `Core React UI & Routing`, `Application Shell & LotuSociety`, `Homepage Search & Popovers`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Application Shell & LotuSociety` be split into smaller, more focused modules?**
  _Cohesion score 0.09361393323657474 - nodes in this community are weakly interconnected._