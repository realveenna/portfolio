# Local execution
- Run from the Git root containing `package.json`. When the workspace opens one level above, use PowerShell `Set-Location -LiteralPath .\portfolio` and activate that same absolute root in Serena.
- `pnpm dev` serves the app. `pnpm start` serves a production build. Use `pnpm.cmd` on Windows if shell shim resolution differs.
- For tracked paths use `git ls-files`. Empty scaffold directories do not exist in clean clones.
- `serena memories check` checks references. If the Windows launcher is blocked, use the configured Serena Python entry point (use `-X utf8` for Windows output) with the same subcommand. Never weaken host security controls.
