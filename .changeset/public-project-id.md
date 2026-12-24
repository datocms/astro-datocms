---
'@datocms/astro': minor
---

Subscribe to a public project with no API token, with the `projectId` prop of `<QueryListener />`

Give a `projectId` and no `token` to receive the published content of a public
project. Every other use needs a `token`, as before: TypeScript refuses
props with no `token` and no `projectId`.

`includeDrafts` and `contentLink` need a `token`: the server refuses them
without one, and TypeScript does too.

When the subscription does not start, the component writes the error to the
browser console, in place of an unhandled promise rejection.
