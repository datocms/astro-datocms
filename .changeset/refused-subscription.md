---
'@datocms/astro': patch
---

Write to the console when the server refuses a subscription

When the server refused the request that starts a subscription, or a
reconnection, the page stopped updating with only an unhandled promise rejection
in the console. `<QueryListener />` now logs the error.
