# Verification
- For application changes run `pnpm exec eslint .`, `pnpm exec tsc --noEmit`, `pnpm build` and applicable tests. Clean clones may need generated route types from the build before standalone type checking.
- Check keyboard/focus, responsive layout, reduced motion, skip/replay and timeline teardown when affected. Separate observed behaviour from untested expectations.
- Review `git status -sb` and `git diff --check`, including untracked files in the review. Report agent contributions and residual risks.
- Lead reads `mem:memory_maintenance` for update rules before changing notes. Refresh affected contracts and `mem:progress` after milestones and check references.
