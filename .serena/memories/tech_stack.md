# Toolchain
- Next.js 16 App Router with React 19, strict TypeScript and ESLint flat config. Read the matching installed Next.js guides. Cache Components and partial prefetching are enabled.
- Tailwind CSS v4 runs through the matching `@tailwindcss/turbopack` CSS rule. Do not layer a second processing pipeline over it.
- GSAP with @gsap/react. Lucide React, Class Variance Authority, clsx and tailwind-merge are already dependencies.
- pnpm pin in `package.json`, resolutions in `pnpm-lock.yaml`, build allowances in `pnpm-workspace.yaml`. For local execution see `mem:suggested_commands`.
