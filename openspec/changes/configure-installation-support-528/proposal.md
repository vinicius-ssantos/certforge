## Why

#528 found the login recovery route unconfigured because support was a build-time setting not forwarded by Compose. An installation-specific runtime contact must be available without signing in.

## What changes

Expose validated public support configuration from the backend, forward it through release/review Compose, render localized configured/unconfigured/unreachable states, and document operator responsibilities. Do not add password reset, account lookup, or email delivery.
