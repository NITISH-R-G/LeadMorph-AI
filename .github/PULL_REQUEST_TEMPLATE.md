## Summary

<!-- What does this PR change, and why? -->

## Related issue(s)

<!-- e.g. Closes #123 -->

## Type of change

- [ ] `feat` — new feature
- [ ] `fix` — bug fix
- [ ] `docs` — documentation only
- [ ] `refactor` — code change that neither fixes a bug nor adds a feature
- [ ] `test` — adding or correcting tests
- [ ] `chore` / `build` / `ci` — tooling, build, or CI changes

## Checklist

- [ ] Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (enforced by commitlint via the Husky `commit-msg` hook)
- [ ] `pnpm lint` passes
- [ ] `pnpm typecheck` passes
- [ ] `pnpm test` passes (and `pnpm coverage` if `packages/shared` changed)
- [ ] `pnpm build` passes
- [ ] Docker images build if `apps/api` or `apps/web` runtime code changed (`docker compose build`)
- [ ] I respected the package boundaries in [`dependency-graph.md`](../dependency-graph.md)
- [ ] I updated relevant docs (`README.md`, `CHANGELOG.md`, ADRs) if behavior or setup changed

## Additional context

<!-- Screenshots, benchmarks, migration notes, etc. -->
