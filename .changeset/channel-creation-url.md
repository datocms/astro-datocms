---
'@datocms/astro': minor
---

Keep the API token on your server, with the `channelCreationUrl` prop of `<QueryListener />`

Set `channelCreationUrl` to an endpoint of your website that calls
`createChannel()` of `datocms-listen` with the API token, and remove the `token`
prop. The endpoint serves visitors and editors in Draft Mode. See
[Keep the API token on your server](https://github.com/datocms/astro-datocms/blob/main/src/QueryListener/README.md#keep-the-api-token-on-your-server).

Pages that use a `token` work as before.
