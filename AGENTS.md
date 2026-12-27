<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# KeaAvatar

Keep the editor static and client-side. Preserve the original option keys, artwork, viewBox and public license files. Keep React 17 inside renderer only.

## Avatar design direction

Keep KeaAvatar visually consistent with the original Avataaars artwork. Aim for a recognizable, minimal illustration even when matching a photo. Use simple silhouettes, flat colors and a few expressive shapes. Prioritize distinct hairstyles, outfits, glasses, facial hair and expressions.

Keep the original face outline, nose and eye set. Avoid realistic eye anatomy, individual gray strands, fine textures and near-duplicate options. Apply the same restraint to AI suggestions and editor controls. Revisit these decisions only when the user explicitly changes direction.

Before adding artwork to the catalog, compare it with the closest existing options on the same portrait at full size, 64 px and 32 px. Change one feature at a time. If the difference disappears at profile size or adds clutter, leave it out. Keep experiments separate from shipped options. Check existing codes and links before retiring any option and flag breaking API changes before release.

Use the official shadcn CLI and examples. The baseline is Base UI, base-nova, neutral, Geist, default radius, Tailwind 4, Lucide and the @/ alias. Retain the theme provider and verify both modes.

Run npm run lint, npm run typecheck, npm test and npm run build after meaningful changes. Update the project notes with behavior or architecture changes.
Use Sora SemiBold for the brand wordmark only. Check workflow triggers before pushing. Deploy static assets separately.

Keep AI resources synchronized with catalog, artwork, option dependencies and link or code changes. Update lib/ai.ts and renderer/reference.js when matching rules or visible contexts change. Never edit generated public/ai files directly. Run npm run renderer and node tests/ai.mjs, review the sheet and check /ai, /ai/reference, /llms.txt, /docs and the keaavatar/ai package exports. Update the guide, tests and docs in the same change.
