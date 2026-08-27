---
title: "Additional guidelines for back-end engineers  -  Technical Writing  -  Google for Developers"
source_url: https://developers.google.com/tech-writing/error-messages/back-end
captured: 2026-07-27
capture_method: html-to-markdown extraction (not byte-identical)
license: see source; Google developer documentation is CC BY 4.0 unless stated
---

This lesson contains recommendations specifically for back-end software engineers.

## Supply error codes

If an error code exists, include it as part of the error message. Error codes help technical users identify the error and find more information from an error index or error catalog.

Not recommended

> Error: You already own this bucket. Select another name from the dropdown list.

Recommended

> Error 409: You already own this bucket. Select another name from the dropdown list.

---

## Include an Error Identifier

Engineers parse logs to learn how and why errors occurred; therefore, include an Error Identifier to help engineers find particular errors more easily. The Error Identifier should stay constant, even if the textual error message changes.

For more information, see the [Errors unit of AIP-193.](https://google.aip.dev/193)

Not recommended

> { "error" : "Bad Request - Request is missing a required parameter: -collection_name. Update parameter and resubmit.

Recommended

> { "error" : "Bad Request - Request is missing a required parameter: -collection_name. Update parameter and resubmit. Issue Reference Number BR0x0071" }
