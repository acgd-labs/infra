# Operations guide

This checklist is for a future deployment. It does not mean the site has been connected to Cloudflare.

## Before a release

1. Confirm the change is reviewed and the working tree contains only intended files.
2. Build and validate the exact commit that will be released.
3. Deploy a preview and check the main user journeys at desktop and mobile sizes.
4. If the change uses a binding, verify the preview points to isolated test data.
5. Confirm the production hostname, route, and Cloudflare zone before promoting.

## After a release

1. Open the production hostname and check the expected document title and first interactive section.
2. Inspect a static asset and one dynamic path if the release includes Worker logic.
3. Check Worker logs/traces and Cloudflare security events for errors or unexpected challenges.
4. Record the release version, commit, date, and outcome in the change history.

## Rollback

1. Identify the failing release and affected path.
2. Roll back to the last known-good code and asset version.
3. Confirm the browser receives the matching assets for that version.
4. If persistent data was changed, follow a separately prepared data recovery or forward-fix procedure; a code rollback does not roll back stored data.
5. Record the cause and prevent recurrence before promoting a replacement.

## Domain or TLS incident

- Check registrar delegation and Cloudflare authoritative nameservers.
- Check that web records point at the intended deployment and use the intended proxy mode.
- Check the browser-facing certificate, then edge-to-origin TLS only if an external origin exists.
- Check DNSSEC delegation and DS status if validating resolvers report DNS failures.
- Preserve MX and domain-validation records during web DNS changes.
