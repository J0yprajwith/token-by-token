# Security Policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Report it privately through GitHub: go to the **Security** tab of this repository and click **Report a vulnerability**. You'll get a reply within a few days.

## Scope

Token by Token is a fully static site: no accounts, no database, no API keys, no user data and no forms. The most relevant issues would be:

- Cross-site scripting (XSS) through lesson content or the glossary renderer
- Weaknesses in the Content Security Policy or other security headers (`next.config.ts`)
- Vulnerable dependencies

## How the project stays safe

- Strict security headers (CSP, `frame-ancestors 'none'`, HSTS, `nosniff`, `Referrer-Policy`)
- Lesson text is rendered as React text nodes. There's no HTML injection from content
- Dependabot keeps dependencies patched; CI runs `npm audit` on every push
