# AGENTS.md

## Project: Eldia

> An archive for the curious. A sanctuary for knowledge.

Eldia is an invite-based, community-driven knowledge-sharing platform.
Users can create accounts, write and upload notes, organize them into
collections, publish selected work, and discover knowledge contributed
by others.

The product should feel like a carefully preserved digital library in an
ancient elven civilization: mysterious, elegant, scholarly, welcoming,
and highly usable. It must not feel like a generic dashboard, a
conventional LMS, or an over-decorated fantasy game.

This file defines the product direction and engineering conventions for
AI coding agents and human contributors. Follow it before making
changes.

------------------------------------------------------------------------

## 1. Core product principles

1.  **Knowledge is meant to be preserved and discovered.** Make
    publishing, finding, reading, and organizing notes effortless.
2.  **Private by default where appropriate.** A user's private notes and
    collections must never be exposed to other users.
3.  **Reading comes first.** The note-reading experience should be calm,
    accessible, responsive, and typography-led.
4.  **Atmosphere must not compromise usability.** Decorative elements
    are secondary to clarity, navigation, performance, and
    accessibility.
5.  **Build a coherent product, not disconnected screens.** Every
    feature should fit the archive, manuscript, collection, or
    contributor mental model.
6.  **Avoid unnecessary complexity.** Prefer simple, maintainable
    solutions and ship the core experience before speculative features.

## 2. Technology stack

Use the following stack unless the project owner explicitly approves a
change.

  Area               Technology
  ------------------ ---------------------------------------
  Frontend           React + TypeScript
  Build tool         Vite
  Styling            Tailwind CSS
  UI primitives      shadcn/ui where useful
  Icons              Lucide
  Animation          Framer Motion, sparingly
  Backend platform   Supabase
  Database           PostgreSQL through Supabase
  Authentication     Supabase Auth
  File storage       Supabase Storage
  Realtime           Supabase Realtime when needed
  Search             PostgreSQL full-text search initially
  Deployment         Vercel

Do not introduce another framework, backend service, state-management
library, or component system without a clear need. Check the existing
repository before installing dependencies.

## 3. Product vocabulary

Use the following names consistently in user-facing copy where they fit
naturally:

-   **The Grand Library** --- public discovery and browsing.
-   **My Archive** --- a user's personal workspace and notes.
-   **Manuscripts** --- individual notes or documents.
-   **Collections** --- curated groups of manuscripts.
-   **Contributors** --- user profiles and community members.
-   **The Observatory** --- personal activity and contribution
    analytics.
-   **The Scriptorium** --- the note-writing/editor experience.
-   **The Fellowship** --- collaborative groups, if implemented later.
-   **Knowledge Trails** --- connected learning paths, if implemented
    later.

These names are a thematic layer over familiar functionality. Keep
labels understandable; do not make users decode fantasy terminology to
perform basic tasks. For example, a button may say **Upload manuscript**
with helper text explaining that it uploads a note or document.

## 4. Visual and interaction direction

### 4.1 Design character

The visual identity should evoke an ancient elven library, scholarly
manuscripts, forest sanctuaries, and celestial cartography.

Aim for: - Restrained ornamentation. - Spacious layouts and deliberate
visual hierarchy. - Fine borders and subtle botanical or celestial
details. - Muted, natural colors. - Elegant editorial typography. - Calm
transitions and purposeful motion.

Avoid: - Excessive glow, neon, purple gradients, or glassmorphism. -
Generic AI-dashboard styling. - Dense panels full of cards. - Decorative
flourishes that reduce legibility. - Constant animation, parallax, or
motion-heavy backgrounds. - Emoji as a substitute for a considered icon
system.

### 4.2 Initial color tokens

Use CSS variables or the project's existing token system. Do not scatter
raw color values throughout components.

  Token              Initial value   Intended use
  ------------------ --------------- -----------------------------
  `--background`     `#101812`       Main forest-dark background
  `--surface`        `#19251D`       Raised surfaces and panels
  `--accent`         `#C6A66B`       Antique-gold emphasis
  `--accent-muted`   `#849B83`       Sage secondary accent
  `--foreground`     `#E8DFC9`       Warm parchment text
  `--border`         `#354438`       Subtle borders

These are starting values, not immutable requirements. Maintain
sufficient contrast and test all interactive states.

### 4.3 Typography

Preferred direction: - **Cinzel** for selected display headings. -
**Cormorant Garamond** for editorial headings and reading surfaces. -
**Inter** for interface text, controls, metadata, and dense information.

Use no more typefaces than necessary. Ensure sensible fallbacks and
avoid using decorative fonts for small text, forms, or long passages.

### 4.4 Two complementary environments

**The Library** - Dark forest-green surfaces. - Antique-gold and
muted-sage accents. - Used for navigation, discovery, dashboards,
profiles, and management.

**The Reading Chamber** - Warm parchment or ivory reading surface. -
Dark ink text. - Generous line height and a comfortable reading width. -
Used for reading and composing manuscripts.

The transition between these environments should feel intentional and
consistent.

### 4.5 Accessibility and responsive behavior

-   Use semantic HTML and accessible names.
-   Support keyboard navigation and visible focus states.
-   Maintain readable contrast; never use color alone to communicate
    status.
-   Respect `prefers-reduced-motion`.
-   Ensure layouts work on mobile, tablet, and desktop.
-   Provide clear loading, empty, error, success, and disabled states.
-   Forms must have labels, validation messages, and useful error
    recovery.

## 5. Main product areas

### 5.1 The Grand Library

Public discovery area containing: - Recently published manuscripts. -
Popular or frequently bookmarked manuscripts. - Curated collections. -
Subject/category browsing. - Search and filtering. - Contributor
recommendations where relevant.

Do not expose private or unlisted content in public queries, search
results, feeds, or recommendations.

### 5.2 My Archive

Personal workspace where authenticated users can: - View and manage
their notes. - Create notes in the built-in editor. - Upload supported
files such as PDFs. - Organize notes into collections. - Set visibility
to private or public. - Edit, archive, or delete their own content.

Show visibility clearly on every note-management surface.

### 5.3 Manuscript detail and reading

A manuscript page should provide: - Title and description. -
Author/contributor information. - Subject and tags. - Rendered note
content or a safe document preview/download. - Bookmark action. -
Comments when enabled. - Related public manuscripts or collections.

Prioritize reading comfort. Do not let sidebars, metadata, or decorative
artwork overwhelm the manuscript.

### 5.4 Contributors

Contributor profiles may include: - Display name and biography. - Public
manuscripts. - Public collections. - Follow/unfollow action. - Public
contribution statistics, if appropriate.

Never expose private account data, email addresses, or private content
through public profiles.

### 5.5 Collections

Users can create collections and add manuscripts they own or are
permitted to curate. Collections should support: - Name and
description. - Cover or visual treatment where useful. - Ordered
manuscript entries. - Visibility controls. - Clear ownership and
attribution.

### 5.6 The Observatory

A personal dashboard may show: - Manuscripts published. - Bookmarks
received. - Most-read or most-bookmarked public work, if reliable
analytics exist. - Recent activity. - Contribution trends.

Do not fabricate analytics. Clearly distinguish unavailable metrics from
zero values.

## 6. Data model guidance

The following is a conceptual starting point. Inspect existing
migrations and schema before changing anything. Prefer additive,
reversible migrations.

Potential tables:

  -----------------------------------------------------------------------
  Table                               Purpose
  ----------------------------------- -----------------------------------
  `profiles`                          Public profile data linked to an
                                      auth user

  `notes`                             Manuscript metadata, content,
                                      visibility, and ownership

  `collections`                       User-created collections

  `collection_notes`                  Ordered many-to-many relationship
                                      between collections and notes

  `bookmarks`                         User bookmarks

  `follows`                           Contributor follow relationships

  `comments`                          Discussion on eligible public
                                      manuscripts

  `tags`                              Reusable tags

  `note_tags`                         Many-to-many note/tag relationship

  `notifications`                     In-app notifications

  `activity_events`                   Carefully scoped activity history,
                                      if required
  -----------------------------------------------------------------------

### Data-model rules

-   Use UUID primary keys unless the existing schema has a strong reason
    not to.
-   Add `created_at` and `updated_at` timestamps where appropriate.
-   Use foreign keys and appropriate delete behavior.
-   Add unique constraints for relationships such as one bookmark per
    user per note.
-   Add indexes for ownership, visibility, publication date, and common
    search/filter paths.
-   Store file metadata in the database and file bytes in Supabase
    Storage.
-   Do not store secrets, service-role keys, or unnecessary personal
    information in user-facing tables.
-   Define visibility and publication semantics explicitly. Avoid
    ambiguous booleans if a status enum or constrained text field is
    clearer.

## 7. Supabase security requirements

Security is a core product feature, not a final polish task.

### 7.1 Row Level Security

-   Enable RLS on every table exposed through the Supabase client.
-   Write explicit policies for `SELECT`, `INSERT`, `UPDATE`, and
    `DELETE`.
-   Users may only modify records they own or are explicitly authorized
    to manage.
-   Public read access must be limited to published, public content.
-   Private notes and private collections must remain inaccessible to
    other users, including through direct API requests.
-   Validate relationship ownership when inserting collection entries,
    comments, bookmarks, and other related records.
-   Do not rely on React route guards or hidden buttons as
    authorization.

### 7.2 Authentication

-   Use Supabase Auth.
-   Handle loading, signed-out, authenticated, and expired-session
    states.
-   Protect private routes, while treating route protection as a UX
    layer rather than the security boundary.
-   Never trust a user ID supplied by the browser when the authenticated
    identity can be derived from the session.
-   Do not log access tokens or sensitive authentication data.

### 7.3 Storage

-   Use separate buckets or clearly separated paths for public and
    private files.
-   Define storage policies for upload, read, update, and delete.
-   Private files must use authenticated access or short-lived signed
    URLs.
-   Validate file type and size on the server/storage boundary where
    possible; client-side checks alone are insufficient.
-   Generate safe storage paths. Do not use raw user-provided filenames
    as trusted paths.
-   Do not expose private bucket contents through public URLs.

### 7.4 Secrets and environment variables

-   Keep the Supabase service-role key on trusted server-side
    infrastructure only. Never put it in a `VITE_` variable or browser
    bundle.
-   Browser code may use only the intended public project URL and
    anon/publishable key, with RLS correctly configured.
-   Keep local secrets in an ignored `.env.local` file.
-   Maintain an `.env.example` containing variable names and placeholder
    values only.
-   Never commit credentials, private keys, tokens, or production data.

## 8. Engineering conventions

### 8.1 TypeScript and React

-   Use TypeScript for application code.
-   Avoid `any`; use explicit types or `unknown` with safe narrowing.
-   Prefer functional components and focused, reusable components.
-   Keep components small enough to understand and test.
-   Separate data access, domain logic, and presentation where
    practical.
-   Avoid putting large database queries and business rules directly
    inside visual components.
-   Use stable keys when rendering lists.
-   Handle asynchronous errors explicitly.
-   Avoid unnecessary global state. Start with local state and existing
    project patterns.

### 8.2 Project structure

Follow the existing repository structure if one already exists. For a
new project, a reasonable starting point is:

``` text
src/
  app/
    routes/
    providers/
  components/
    ui/
    layout/
    shared/
  features/
    auth/
    library/
    notes/
    collections/
    contributors/
    bookmarks/
    notifications/
  hooks/
  lib/
    supabase/
    utils/
  types/
  styles/
supabase/
  migrations/
  seed.sql
public/
```

Keep feature-specific components, hooks, types, and data-access
functions close to their feature. Do not create abstractions without a
real use case.

### 8.3 Data access

-   Centralize Supabase client initialization.
-   Keep queries and mutations in feature-level service modules or
    hooks.
-   Select only the columns needed.
-   Paginate growing lists such as library search results and activity
    feeds.
-   Use database constraints as well as client validation.
-   Treat all client input and returned data as untrusted until
    validated.
-   Prefer database-side filtering and sorting over downloading large
    datasets to filter in the browser.

### 8.4 Forms and validation

-   Validate required fields and reasonable length limits.
-   Show actionable field-level errors.
-   Preserve user input when a submission fails.
-   Prevent accidental duplicate submissions.
-   Confirm destructive actions such as deleting a manuscript or
    collection.
-   Sanitize or safely render user-authored content. Never inject
    arbitrary HTML into the DOM.

### 8.5 Performance

-   Lazy-load routes and heavy editor/preview components when
    appropriate.
-   Optimize images and avoid shipping unnecessarily large assets.
-   Avoid unbounded queries.
-   Use pagination or incremental loading for library feeds.
-   Avoid unnecessary re-renders and expensive animations.
-   Keep the initial experience fast on average mobile connections.

## 9. Content safety and trust

-   Treat uploaded files and user-generated content as untrusted.
-   Do not execute uploaded content or render unsanitized HTML.
-   Provide a way to report inappropriate or infringing content before
    broad public launch.
-   Make ownership and attribution visible.
-   Do not imply that uploaded notes are verified, authoritative, or
    endorsed.
-   Establish clear rules for copyright, plagiarism, and permitted
    uploads.
-   Do not expose private drafts in previews, metadata endpoints, search
    indexes, or notification payloads.

## 10. Testing expectations

Add tests appropriate to the feature and the repository's existing test
setup.

At minimum, verify: - Signed-out users cannot access private archive
data. - A user cannot read or modify another user's private notes. -
Public library queries return only published public manuscripts. - Users
cannot add notes they do not own to private collections unless
explicitly permitted. - Storage policies prevent unauthorized
private-file access. - Forms handle invalid input and network
failures. - Core routes work at mobile and desktop widths.

For RLS and storage behavior, test policies against Supabase or a
suitable local test environment. Do not treat frontend tests as proof of
database security.

## 11. Development workflow for agents

Before changing code:

1.  Inspect the repository, package scripts, existing components,
    routes, and Supabase setup.
2.  Read relevant migrations and existing RLS/storage policies before
    modifying data behavior.
3.  Identify the smallest coherent implementation that satisfies the
    request.
4.  Reuse established patterns and dependencies where possible.
5.  State assumptions when requirements are ambiguous; do not invent
    product behavior that affects privacy or permissions.

While implementing:

1.  Make focused, incremental changes.
2.  Keep visual changes consistent with the design direction.
3.  Add or update database migrations for schema changes.
4.  Add or update RLS and storage policies alongside any new user data.
5.  Add loading, empty, error, and success states.
6.  Keep secrets out of source control and browser code.

Before finishing:

1.  Run the available lint, type-check, and test scripts.
2.  Build the application if a build script exists.
3.  Review the diff for accidental unrelated changes or exposed secrets.
4.  Summarize what changed, what was tested, and any remaining
    limitations.
5.  Never claim a test passed unless it was actually run and passed.

Do not silently weaken security policies to make a feature work. If a
policy blocks a legitimate workflow, understand the data relationship
and fix the policy narrowly.

## 12. MVP scope and priorities

Build in this order unless the project owner changes priorities.

### MVP 1 --- Foundation

-   Application shell and responsive navigation.
-   Landing page and visual design system.
-   Sign up, sign in, sign out, and profile setup.
-   Supabase client and database migrations.
-   RLS baseline.

### MVP 2 --- Personal archive

-   Create and edit text notes.
-   Upload PDFs.
-   List and search a user's own notes.
-   Private/public visibility.
-   Delete or archive notes.
-   Private storage access.

### MVP 3 --- Public library

-   Publish a manuscript.
-   Browse public manuscripts.
-   Manuscript detail and reading view.
-   Search, categories, and tags.
-   Pagination and useful empty states.

### MVP 4 --- Community

-   Collections.
-   Bookmarks.
-   Contributor profiles.
-   Comments and follows, after moderation and permissions are
    considered.

### Later enhancements

-   Real-time notifications.
-   Collaborative collections and the Fellowship.
-   Knowledge Trails.
-   Constellation-style knowledge map.
-   Observatory analytics.
-   Rich-text editor enhancements and document preview improvements.

Do not build later enhancements before the core archive, publishing,
reading, and privacy workflows are reliable.

## 13. Definition of done

A feature is complete only when:

-   It solves the requested user problem.
-   It follows the Eldia visual and language direction.
-   It works responsively and accessibly.
-   It includes loading, empty, error, and success states as relevant.
-   It validates user input.
-   Its database and storage permissions are secure.
-   It does not expose private data.
-   Relevant tests, type checks, linting, and builds pass, or any
    failures are clearly reported.
-   Documentation or environment examples are updated when needed.

------------------------------------------------------------------------

## Final instruction

When making product or implementation decisions, favor **quiet elegance,
strong privacy, excellent reading and discovery, and maintainable
engineering**.

Eldia should feel like a living archive: beautiful enough to invite
exploration, simple enough to use every day, and trustworthy enough for
people to preserve their work in it.
