# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in LeadMorph-AI, please **do not** open a public GitHub issue.

Instead, report it privately using [GitHub Security Advisories](https://github.com/NITISH-R-G/LeadMorph-AI/security/advisories/new) for this repository (Security tab → "Report a vulnerability"). This creates a private channel with the maintainers to discuss and fix the issue before public disclosure.

Please include, where possible:

- A description of the vulnerability and its potential impact
- Steps to reproduce, or a proof of concept
- The affected version/commit
- Any suggested remediation

## What to expect

- We aim to acknowledge new reports promptly and provide an initial assessment as soon as we're able.
- We'll coordinate with you on a disclosure timeline once the issue is confirmed and a fix is available.
- Please give us reasonable time to address the issue before any public disclosure.

## Supported Versions

LeadMorph-AI is under active pre-1.0 development on the `main` branch. Only the latest commit on `main` is supported; there are no maintained release branches at this time.

## Scope

This policy covers the code in this repository (`apps/*`, `packages/*`, infrastructure/config files). It does not cover third-party dependencies — please report those directly to the relevant upstream project, though we're happy to help route reports where useful.

## Automated Security Tooling

This repository already runs:

- [CodeQL](.github/workflows/codeql.yml) static analysis on every push, pull request, and weekly on a schedule.
- [Dependabot](.github/dependabot.yml) for automated dependency updates.
