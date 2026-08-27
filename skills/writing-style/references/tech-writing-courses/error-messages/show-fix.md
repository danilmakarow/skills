---
title: "Explain how to fix the problem  -  Technical Writing  -  Google for Developers"
source_url: https://developers.google.com/tech-writing/error-messages/show-fix
captured: 2026-07-27
capture_method: html-to-markdown extraction (not byte-identical)
license: see source; Google developer documentation is CC BY 4.0 unless stated
---

Create **actionable error messages**. That is, after explaining the cause of the problem, explain how to fix the problem.

Not recommended

> The client app on your device is no longer supported.

Recommended

> The client app on your device is no longer supported. To update the client app, click the
>
**Update app**

> button.

Here's a second example:

Not recommended

> Could not fetch resource:
> - Quota 'CPUS' exceeded. Limit: 1.0 in region us-central-1.

Recommended

> You requested 2.0 CPUs, which exceeds your quota of 1.0 CPUs in the us-central-1 region. To fix the problem, take either of the following actions:
> - Increase your CPU quota in the us-central-1 region.
> - Make your request in a region where you have more CPU quota.
> See
>
*[URL of documentation]*

> for details.

**Next unit:** [Provide examples](/tech-writing/error-messages/provide-examples)
