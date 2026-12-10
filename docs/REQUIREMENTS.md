# Fahemny — Requirements (Phase 1 demo)

Derived from the project proposal *Autonomous AI-Powered Personalized Interactive Learning
Platform* (Track 2 — Agentic AI). Fahemny (فهّمني, "help me understand") is the tutor character children see.

The Phase 1 demo is a **proof of concept**: the adaptive teaching loop runs for real in the
browser (a deterministic, rule-based agent), while curriculum excerpts, assessment items and
student profiles are **synthetic demo data**. The LLM, embeddings, ChromaDB and speech services
named in the proposal are represented by clearly labelled stand-ins behind the same interfaces.

Priority: **M** = must have for the demo, **S** = should have, **F** = future (out of demo scope).

## Users

| User | Goal |
|---|---|
| Learner (Grade 4, age 9–10) | Understand a lesson through short activities, in Arabic |
| Parent / guardian | Control participation and data, see what the child is working on |
| Teacher / educator | Review flagged content and see common misconceptions |
| Hackathon judge | See the autonomous loop reason, act and adapt, step by step |

## Functional requirements

### Learner experience
| ID | Requirement | P |
|---|---|---|
| FR-1 | The learner picks a (synthetic) profile; no real name, age or location is collected. | M |
| FR-2 | The learner chooses a subject (Mathematics, Social Studies) and a Grade 4 lesson. | M |
| FR-3 | Each lesson starts with a short diagnostic question. | M |
| FR-4 | Interactive activities: fraction pizza builder, equal-parts sorter, Nile journey, Nile life map. | M |
| FR-5 | Every explanation and question can be read aloud in Arabic (browser speech; Azure TTS later). | S |
| FR-6 | Gentle, misconception-specific feedback; never "wrong!" alone. Stars reward effort. | M |
| FR-7 | Arabic-first right-to-left interface with an English toggle for reviewers. | M |
| FR-8 | Spoken answers (Whisper). | F |

### Autonomous tutor (agent loop)
| ID | Requirement | P |
|---|---|---|
| FR-10 | **Observe**: record each answer with the item, choice and time. | M |
| FR-11 | **Diagnose**: map a wrong choice to a labelled misconception (e.g. numerator/denominator swap). | M |
| FR-12 | **Retrieve**: fetch curriculum excerpts by concept and misconception, citing book, edition and page. | M |
| FR-13 | **Plan**: choose the next action from student state, not a fixed sequence: reteach with a targeted activity, revisit a prerequisite / simplify, check in a new context, advance, or stop and refer to a teacher. | M |
| FR-14 | **Personalise**: prefer check questions that match the learner's interests (football, animals, food). | S |
| FR-15 | **Verify** before display: curriculum grounding, deterministic maths check, age suitability, educator review status. Content that fails is withheld. | M |
| FR-16 | **Update**: rule-based mastery per concept (0–100%) and misconception counts. | M |
| FR-17 | Show the agent's reasoning trace ("Fahemny's notebook") beside the lesson. | M |
| FR-18 | The loop ends after at most 3 checks; unresolved confusion is flagged for a teacher. | M |

### Progress and oversight
| ID | Requirement | P |
|---|---|---|
| FR-20 | Progress page: mastery per concept, what Fahemny noticed, recent activity. | M |
| FR-21 | Progress persists between visits (browser storage in the demo, SQLite later). | M |
| FR-22 | Grown-ups corner: consent toggles (voice, saving progress, sharing with teacher), data inventory, data deletion. | M |
| FR-23 | Teacher review queue for content flagged by the verifier, with approve / keep hidden. | S |
| FR-24 | Reset the demo to its seeded data. | M |
| FR-25 | Full parent dashboard, more grades, generated illustrations. | F |

## Non-functional requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-1 | Usability (children) | Touch targets ≥ 48 px, large text (≥ 18 px body), one task per screen, icons alongside words, no time pressure. |
| NFR-2 | Accessibility | WCAG 2.1 AA contrast, full keyboard use with visible focus, `prefers-reduced-motion` respected, SVG activities have text labels. |
| NFR-3 | Localisation | Arabic default, correct RTL layout via logical CSS properties; all copy in one place per locale. |
| NFR-4 | Privacy | Data minimisation: nickname only, no identifiers; synthetic profiles only; nothing leaves the device in the demo; one-tap deletion. |
| NFR-5 | Safety | No free-text generation shown to children without verification; maths answers checked deterministically. |
| NFR-6 | Transparency | Every adaptive decision has a human-readable reason and evidence. |
| NFR-7 | Performance | Loads in < 2 s on a mid-range phone; every action responds in < 100 ms (the agent runs locally). |
| NFR-8 | Responsiveness | Works from 360 px phones to desktop. |
| NFR-9 | Maintainability | Agent logic is pure TypeScript with unit tests, separate from UI; content is data, not code; CI runs lint, typecheck, tests and build. |
| NFR-10 | Extensibility | New lessons and activities are added as data plus one activity component; the agent interfaces mirror the planned backend (LangGraph, retrieval, verifier). |
| NFR-11 | Honesty | Demo data is labelled as synthetic; curriculum excerpts are illustrative, not quoted textbook text. |

## Demo scope (what is real vs. simulated)

| Component (proposal) | In this demo |
|---|---|
| LangGraph orchestrator | `src/agent/tutor.ts`: same observe → diagnose → retrieve → plan → verify → update loop, rule-based |
| BGE-M3 + ChromaDB retrieval | Keyword and tag scoring over synthetic excerpts (`src/agent/retrieve.ts`) |
| Gemini Flash explanations | Pre-written, educator-style explanations in `src/data` |
| SymPy answer checking | Exact fraction comparison (`src/agent/verify.ts`) |
| SQLite progress store | `localStorage` |
| Azure Arabic TTS | Browser `speechSynthesis` (when an Arabic voice is available) |
