# Original specification (owner, 2026-12-04)

Build a complete, production-ready personal portfolio and independent publishing platform that represents my professional career, products, technical expertise, research, personal interests, travels, and writings through a distinctive Windows XP and macOS-inspired interactive web experience.
This is not an operating system simulator. It is a modern personal website that borrows the visual identity, interaction patterns, nostalgia, typography, iconography, window designs, and sound design of these operating systems. Prioritize exceptional visual quality, artistic direction, usability, performance, and maintainability over unnecessary simulation mechanics.
1. Creative Direction
The central concept is “Two operating systems. One personal history.”
Windows XP was my first operating system. The Windows environment should represent the beginning of my relationship with computers and technology, while the macOS environment represents my present-day professional and creative world.
The website should feel like my personal home on the internet rather than a conventional developer portfolio or SaaS landing page.
Avoid generic AI-generated design, excessive gradients, glowing elements, repetitive rounded cards, oversized marketing headlines, unnecessary badges, and conventional dashboard layouts.
Create a coherent, memorable, carefully art-directed experience. Research authentic Windows XP and macOS visual references before implementing the design.
Do not include a personal photo gallery, photo albums, dedicated contact section, contact page, contact form, or business inquiry system.
2. Entrance Experience
Create a minimal, full-screen opening scene featuring a realistically rendered vintage desktop computer with a CRT monitor, keyboard, mouse, computer case, physical business card, and card reader.
The composition should feel like premium industrial product photography: intentional lighting, realistic materials, carefully considered proportions, subtle shadows, and a clean background.
A persistent Windows / Mac selector should be positioned at the top of the website.

* Windows mode displays a vintage Windows XP-era computer.
* Mac mode displays an aesthetically distinctive Apple computer with a corresponding environment.
* Switching environments should transform the device, surrounding visual elements, interface, typography, and sound identity through a polished transition.

The computer screen is initially turned off. The visitor activates it by passing my business card through the card reader.
Support three interaction methods:

* Dragging or swiping the physical business card through the reader.
* Scrolling downward to trigger a coordinated card swipe animation.
* Clicking or tapping the business card to automatically complete the interaction.

All methods must trigger the same entrance sequence without duplicated animations or inconsistent application states.
Animate the business card naturally, including movement, rotation, perspective, shadows, and interaction with the reader. Follow this with card acceptance, monitor activation, and a short boot sequence.
The CRT monitor should have subtle, realistic scanlines, screen curvature, phosphor glow, and power-on behavior without compromising readability.
Display a minimal terminal-style welcome sequence:

```
Card detected.
Initializing personal archive...
Loading projects...
Loading memories...

Welcome to my world.
```

The card interaction is purely decorative and must not be treated as real authentication.
After the welcome sequence, transition smoothly into the selected portfolio interface. The physical monitor can become the visual transition into the full-screen website.
Keep the entire interaction concise. Provide a visible but unobtrusive Skip Intro option. Returning visitors should be able to access content immediately. Support reduced-motion preferences and keyboard accessibility.
3. Windows XP Experience
Use Windows XP as the primary historical reference, especially its Luna visual language, early-2000s typography, classic window frames, familiar iconography, taskbar, Start menu, wallpapers, and application navigation.
Recreate the atmosphere with attention to detail rather than applying a superficial retro theme.
Use appropriately styled applications and windows to present the portfolio content. The desktop should feel authentic, intentional, and visually uncluttered.
Include a special desktop shortcut named `Where it all started.txt`, which opens a personal article about my first experience with Windows XP and my journey from discovering computers to becoming a software engineer and product builder.
The article must be editable through the CMS. Do not invent childhood memories, personal experiences, or biographical facts.
4. macOS Experience
Create an equally polished macOS-inspired alternative using Apple’s design philosophy, refined typography, Finder-inspired navigation, Dock, menu bar, native-looking application windows, carefully designed icons, and fluid transitions.
Use application-specific visual references:

* Finder for projects and archives.
* Preview for my CV.
* Maps for visited places.
* News or Safari Reader for articles.
* Notes for personal ideas and bookmarks.
* Terminal-inspired interfaces for technical research.

These are visual metaphors, not functional operating system replicas. Do not implement unnecessary file systems, executable terminals, system utilities, or complete operating system behavior.
Both environments must provide access to exactly the same underlying content. Switching between them must preserve the current page, selected project, article, and navigation context without restarting the introduction.
5. Sound Design
Create a cohesive sound identity for both environments.
Include subtle, high-quality sound effects for:

* Picking up the business card.
* Card movement and physical swipe.
* Card reader acceptance.
* CRT monitor activation and electrical hum.
* Computer fan and mechanical disk activity.
* Terminal typing.
* Windows-inspired startup sequence.
* Mac-inspired startup sequence.
* Application opening and closing.
* Environment switching.
* Selected meaningful interface interactions.

Use licensed, original, or appropriately sourced audio assets. Do not assume proprietary Microsoft or Apple audio assets are freely licensed.
Use the Web Audio API or an equivalent lightweight audio manager. Respect browser autoplay restrictions and initialize audio after user interaction.
Provide a persistent sound toggle and volume control. Remember user preferences. Avoid repetitive, intrusive, or excessive sound playback.
Sound should enhance the experience rather than become a distraction.
6. Information Architecture
Organize the website into three interconnected areas: Professional, Intellectual, and Personal.
Professional
About Me

* Personal introduction.
* Professional identity.
* Interests and motivations.
* Product development philosophy.
* Current professional focus.

Resume / CV

* Interactive, professionally formatted CV.
* Downloadable PDF.
* Professional summary.
* Employment history.
* Education.
* Technical competencies.
* Selected projects.
* Certifications, languages, and relevant achievements.

Experience

* Career timeline.
* Companies and positions.
* Responsibilities.
* Technical contributions.
* Systems developed.
* Verified achievements and measurable outcomes.

Education

* University education.
* Relevant courses.
* Certifications.
* Additional training.

Tech Stack

* Programming languages.
* Frameworks and libraries.
* Databases.
* Cloud infrastructure.
* Distributed systems.
* AI and machine learning technologies.
* Development and deployment tools.

Do not simply display a collection of technology logos. Connect technologies to real projects, practical use cases, experience, and architectural decisions.
Projects

* Published products.
* Websites.
* Applications.
* Software systems.
* Personal projects.
* Research projects.
* Experimental prototypes.

Each project must support:

* Name and description.
* Cover image, product screenshots, videos, and demo.
* Project status.
* Problem statement.
* Target audience.
* Solution.
* Technical architecture.
* Technology stack.
* Development process.
* My responsibilities and contributions.
* Challenges and lessons learned.
* Verified performance metrics where available.
* Product URL.
* Repository URL.
* Related articles.
* Development timeline.

Support statuses such as Live, In Development, Prototype, Research, and Archived. Clearly distinguish completed products from experiments and concepts.
Prepare the content structure for projects such as How Many Bugging Question, MedBook AI, Growth OS, Lead Intelligence & Outreach OS, PlayProbe AI, FootballLobby, WWTM, Valuable Ball, and other existing or future projects.
Use available verified project information. Do not fabricate features, revenue, user numbers, benchmark results, or completion statuses.
Open Source

* GitHub repositories.
* Contributions.
* Personal libraries and tools.
* Technical experiments.
* Links to relevant source code.

Intellectual
Journal / Blog
Create a complete independent publishing platform within the portfolio.
Support categories including:

* Artificial Intelligence.
* Software Engineering.
* System Architecture.
* AI Research.
* Product Development.
* Entrepreneurship.
* Build in Public.
* Technology History.
* Personal Thoughts.
* Travel and Culture.

Provide an editorial-quality reading experience with excellent typography, readable line lengths, article navigation, syntax highlighting, tables, diagrams, mathematical notation, article illustrations, citations, references, and related content.
Support featured articles, categories, tags, search, reading time, publication dates, updated dates, drafts, scheduled publication, and RSS.
Prepare an editable initial article titled “My First Computer Ran Windows XP”, exploring the historical significance of Windows XP and my personal journey with technology.
Additional editorial topics may include:

* Why I'm Building My Own Medical NLP Engine.
* We Built Products Nobody Bought. Here's What Went Wrong.
* Engineering High-Throughput Scraping Systems.
* Building Autonomous AI Systems.
* Small Language Models and Their Potential.
* The Hidden Cost of Building with AI.

Treat these as editorial ideas, not automatically generated factual articles.
AI Lab

* AI model experiments.
* NLP research.
* Retrieval and ranking systems.
* Agentic architectures.
* Benchmarks.
* Evaluation methodologies.
* Technical findings.
* Research notes.
* Open questions.
* Failed experiments and lessons learned.

Clearly distinguish hypotheses, verified results, experimental findings, and unvalidated claims.
Ideas

* Future product concepts.
* Personal observations.
* Business ideas.
* Technical possibilities.
* Unfinished experiments.

Bookmarks

* Favorite websites.
* Useful tools.
* Research papers.
* Inspiring products.
* Articles.
* Design references.
* Internet discoveries.

Now

* Current projects.
* What I am learning.
* What I am researching.
* Current interests.
* Upcoming plans.
* Last updated date.

Personal
Places
Create an interactive world map displaying countries, cities, and places I have visited.
Each place should support:

* Geographic location.
* Visit date or period.
* Personal notes.
* Favorite locations.
* Cultural observations.
* Related articles and memories.

Use a map interface visually adapted to each operating system.
Provide meaningful map statistics, such as the number of countries and cities visited, calculated from actual published entries.
Do not include personal travel photography, photo albums, or gallery functionality. The Places experience should focus on geographic exploration, written memories, observations, and personal reflections.
Only display locations I explicitly add or approve. Do not expose private addresses, live location, or unnecessary personal location information.
Interests

* Football.
* Technology.
* Artificial intelligence.
* Product design.
* Entrepreneurship.
* Other personal interests.

Allow new interests and collections to be added dynamically.
7. Content Management System
Build a secure, private `/admin` interface that enables complete content management without editing source code or redeploying the website.
The public website should follow the operating system-inspired creative direction. The administration interface should prioritize simplicity, speed, clarity, and usability rather than reproducing the public desktop aesthetic.
Support:

* Creating, editing, deleting, archiving, and publishing projects.
* Writing and managing articles.
* Managing CV information, employment history, and education.
* Updating technical skills and experience.
* Managing research entries and benchmark data.
* Adding visited places and map markers.
* Managing personal interests, ideas, and bookmarks.
* Uploading project screenshots, article illustrations, documents, videos, and interface audio assets.
* Editing homepage content.
* Configuring navigation and desktop shortcuts.
* Managing SEO metadata.
* Previewing unpublished content.
* Draft and published content states.
* Scheduled article publication.
* Content asset management.
* Content search and filtering.
* Content ordering and featured items.
* Analytics overview.

Do not implement personal gallery management, photo albums, contact management, inquiry management, or messaging functionality.
Use a high-quality rich text editor with Markdown import/export, code blocks, tables, images, mathematical notation, and references.
Use proper authentication, authorization, input validation, sanitization, secure file uploads, and database constraints. Protect all administrative operations on the server side.
Provide content export and backup capabilities.
8. Marketing and Content Distribution
The portfolio must become the central distribution hub for my products, research, and personal brand.
Every project, article, research entry, and relevant personal collection should have its own permanent, shareable, SEO-friendly URL.
Examples:

```
/projects/medbook-ai
/projects/how-many-bugging-question
/journal/my-first-computer-ran-windows-xp
/journal/building-medical-nlp
/lab/retrieval-experiments
/places/tbilisi
/resume
/tech-stack
/now
/bookmarks
```

Visitors arriving through a direct link must be able to access the requested content immediately without completing the card swipe or boot sequence.
Include article and project sharing, Open Graph images, social previews, RSS, related content, newsletter-ready content, and clear links to published products.
Integrate a lightweight AI-assisted content distribution workflow into the administration panel.
For any published article or project update, generate editable drafts for:

* X posts and threads.
* Reddit discussion posts.
* LinkedIn posts.
* YouTube video scripts.
* YouTube Shorts and Instagram Reels scripts.
* Instagram carousel content.
* Newsletter summaries.

Adapt each output to its platform instead of duplicating identical promotional content. Preserve the original source material and avoid unsupported claims.
Keep publishing under explicit user control. Do not automatically post spam, unsolicited replies, or repetitive content. If no AI provider is configured, the rest of the website and CMS must remain fully functional.
Track meaningful metrics including traffic sources, article engagement, project visits, outbound product clicks, CV downloads, and campaign attribution using UTM parameters.
Do not turn this into a separate oversized marketing automation product.
The primary conversion goals are product discovery, outbound product visits, article readership, and professional credibility. Do not introduce contact forms or lead capture mechanisms.
9. Technical Architecture
Use a modern, maintainable architecture:

* Next.js with App Router.
* TypeScript with strict mode.
* React.
* Tailwind CSS and a custom design system.
* Motion for interaction and transition animations.
* GSAP only where complex coordinated timelines genuinely require it.
* Zustand or an appropriately lightweight state management solution.
* Neon PostgreSQL.
* Drizzle ORM and versioned database migrations.
* Auth.js or an equivalent secure authentication system.
* Tiptap for rich text editing.
* MapLibre GL JS for geographic visualization, with a properly licensed map tile provider.
* S3-compatible object storage or Vercel Blob for content assets.
* Web Audio API for sound management.
* Vercel for deployment.
* Privacy-conscious analytics.
* Vitest and Playwright for automated testing.

Prefer high-quality layered 2D and 2.5D assets for the device scenes. Use Three.js or React Three Fiber only if a specific visual interaction genuinely requires 3D and the performance impact is justified.
Do not introduce heavy dependencies unnecessarily.
Use a shared content engine and two independent presentation themes. All project data, articles, CV information, map entries, and personal content must be stored once and rendered through the selected environment.
Separate content management, domain logic, visual themes, animation orchestration, audio management, routing, and persistence.
Create reusable components and design tokens while allowing Windows XP and macOS to maintain genuinely distinct visual identities.
Persist user preferences for environment, sound, and intro completion.
10. SEO, Accessibility and Performance
The visual experience must not compromise the fundamental functionality of a professional website.
Implement:

* Server-rendered or statically generated public content.
* Semantic HTML.
* Canonical URLs.
* Dynamic metadata.
* Open Graph and social sharing images.
* XML sitemap.
* Robots.txt.
* Structured data for Person, Article, and relevant project content.
* RSS feed.
* Accessible navigation.
* Keyboard interactions.
* Visible focus states.
* Appropriate contrast.
* Reduced-motion support.
* Screen reader compatibility.
* Mobile and tablet layouts.
* Optimized images and media.
* Lazy-loaded nonessential assets.
* Route-based code splitting.
* Efficient audio loading.
* Graceful failure when animation, maps, or audio cannot initialize.

Target WCAG 2.2 AA accessibility and strong Core Web Vitals.
The portfolio should remain readable and functional even when advanced animations or interactive visual features are unavailable.
Mobile must receive a deliberately designed experience, not a scaled-down desktop screenshot. Preserve the same creative identity while adapting navigation and interactions to touch screens.
11. Visual Quality Requirements
The opening experience and operating system-inspired interfaces are the most distinctive parts of the product. Treat them as core deliverables rather than decorative extras.
Source or create high-quality, appropriately licensed assets for:

* Vintage computer hardware.
* Apple computer hardware.
* CRT monitor and screen effects.
* Keyboard and mouse.
* Physical business card.
* Card reader.
* Desktop wallpapers.
* Application icons.
* Window controls.
* Cursor styles.
* System sounds.
* Material textures and shadows.

Ensure visual consistency across all assets.
Do not use emoji as primary application icons, generic placeholder illustrations, low-quality stock assets, or unfinished geometric approximations of computer hardware in the final production experience.
Validate hardware proportions, realistic card movement, screen alignment, visual transitions, responsive positioning, and typography.
If the required visual assets cannot be created or obtained at sufficient quality, explicitly identify the missing assets rather than silently substituting inferior final designs.
Do not confuse removing the personal photography section with removing visual assets. Product screenshots, technical illustrations, wallpapers, article graphics, and computer renders remain essential.
12. Development and Execution
Take ownership of the complete project lifecycle.
First, inspect the existing repository, available assets, personal information, project documentation, and infrastructure if any exist. Preserve useful completed work.
Create a concise implementation plan, information architecture, data model, visual direction, and prioritized task list.
Then implement the entire system:

1. Project foundation and technical architecture.
2. Shared content model and database.
3. Windows XP and macOS design systems.
4. Computer scenes and physical business card interaction.
5. Boot sequences and sound design.
6. Public navigation and content pages.
7. Projects, CV, experience, education, and technical stack.
8. Journal and editorial reading experience.
9. Research, ideas, bookmarks, and current activities.
10. Interactive travel map and personal interests.
11. Secure CMS and content asset management.
12. AI-assisted content repurposing.
13. SEO, analytics, accessibility, and performance optimization.
14. Automated testing and visual review.
15. Production deployment configuration and documentation.

Execute all feasible implementation tasks without stopping for unnecessary approvals. Make reasonable, reversible decisions where information is missing. Ask for clarification only when a critical decision, missing credential, personal fact, or unavailable asset genuinely blocks progress.
Do not fabricate personal information. Maintain a structured list of missing content that I can complete through the administration panel.
13. Acceptance Criteria
The project is complete only when:

* Both Windows XP and macOS experiences are functional and visually distinct.
* The opening computer scenes meet the intended visual quality.
* Card swipe, drag, scroll, click, and touch interactions work reliably.
* Boot animations and sound effects function correctly.
* The intro can be skipped and does not obstruct direct content links.
* Switching environments preserves the current content and navigation context.
* All professional, intellectual, and personal sections are implemented.
* The CV is readable, editable, and downloadable.
* Projects have complete, individually shareable pages.
* Articles can be created, edited, previewed, and published through the CMS.
* Travel locations, research, bookmarks, and personal information can be managed without redeployment.
* AI-assisted content generation works when configured and fails gracefully otherwise.
* Administrative routes and mutations are properly secured.
* The website works across desktop, tablet, and mobile.
* SEO metadata, sitemap, RSS, analytics, and social previews are functional.
* Automated tests cover critical user journeys.
* Actual browser testing and screenshot-based visual reviews have been performed.
* No personal photo gallery, photo albums, dedicated contact section, contact page, contact form, or inquiry system exists.
* No critical broken links, console errors, incomplete interactions, or placeholder production features remain.
* The application is documented and ready for deployment.

Provide a final report containing implemented features, architecture decisions, screenshots, test results, performance measurements, remaining content requirements, environment variables, deployment instructions, and any genuine unresolved blockers.
Do not claim that a feature is complete unless it has been implemented and verified. Do not claim that the application is deployed unless deployment has actually succeeded.
The final product should feel like a carefully crafted, nostalgic, personal internet destination that people remember and voluntarily share — while remaining a serious professional portfolio, an independent AI and engineering publication, and the central marketing hub for everything I build.

---

# Continuation directives (owner, 2026-12-05) — summary of binding additions
- Security by design: maintained auth (Better Auth chosen, ADR-1), owner-only admin, no registration, MFA/passkeys, server-side authz on every privileged path, deny-by-default, CSP/headers, upload validation, sanitization, threat model, automated security regression tests in CI (deps, secrets, SAST, authz, prod config).
- Not an OS simulator: no terminals that execute, no virtual FS, no system utilities.
- XP and macOS must differ in composition, navigation, window style, typography, iconography, hardware scene, animation and sound — not colour swaps. Shared content/routes/state.
- Intro: realistic minimal computer scene (XP-era CRT vs distinctive Apple-like all-in-one), persistent Windows/Mac selector, business card + reader, drag/swipe/scroll/click/tap, coordinated reader acceptance → monitor on → boot → terminal welcome → transition. Optional sound, Skip Intro, returning-visitor prefs, keyboard + reduced-motion.
- Art direction is a primary deliverable: no CSS-drawn placeholder computers, no simplistic geometry, no emoji icons, no SaaS-dashboard look, no excessive gradients/glow/glassmorphism/oversized headings/repetitive rounded cards/badges.
- Sound identity: card movement, reader accept, CRT on, startup tones, keyboard typing, transitions. Original (synthesized). Persistent mute + volume.
- Excluded: photography/galleries, contact pages/forms, inquiries, registration, messaging, lead capture.
- No fabricated personal facts/metrics. Missing content stays editable + unpublished.
- CMS: create/edit/preview/publish/schedule/archive/delete, rich text + Markdown, assets, search/filter, navigation config, export/backup restorable, versioned migrations. Simple, not OS-styled.
- Marketing: permanent SEO URLs, direct links bypass intro, SSR/SSG, canonical, metadata, sitemap, robots, RSS, JSON-LD, OG images, related content, outbound product links, privacy analytics, UTM, engagement/product-click/CV-download/source metrics. AI repurposing into editable drafts (X, Reddit, LinkedIn, YouTube, Shorts, Reels, carousel, newsletter); never auto-publish; site works with no AI provider.
- Targets: Core Web Vitals, WCAG 2.2 AA, mobile/tablet/laptop/desktop. Evidence-based verification in real browsers.
