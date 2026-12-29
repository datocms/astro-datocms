---
'@datocms/astro': minor
---

Subscribe to a public project with no API token, with the `projectId` prop of `<QueryListener />`

Give a `projectId`, and no `token` or `channelCreationUrl`, to receive the
published content of a public project. `includeDrafts` and `contentLink` still
need a token. See
[Read a public project with no token](https://github.com/datocms/astro-datocms/blob/main/src/QueryListener/README.md#read-a-public-project-with-no-token).

Pages that use `channelCreationUrl` or `token` work as before.
