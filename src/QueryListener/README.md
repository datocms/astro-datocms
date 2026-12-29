# Live real-time updates

`<QueryListener />` is an Astro component that you can use to implement client-side reload of the page as soon as the content of a query changes. It uses DatoCMS's [Real-time Updates API](https://www.datocms.com/docs/real-time-updates-api/api-reference) to receive the updated query results in real-time, and is able to reconnect in case of network failures.

Live reloads are great to get instant previews of your content while editing it inside DatoCMS.

`<QueryListener />` is based on the `subscribeToQuery` helper provided by the [datocms-listen](https://www.npmjs.com/package/datocms-listen) package.

## Table of Contents

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [Installation](#installation)
- [Reference](#reference)
- [Keep the API token on your server](#keep-the-api-token-on-your-server)
- [Initialization options](#initialization-options)
- [Read a public project with no token](#read-a-public-project-with-no-token)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

## Installation

```
npm install --save @datocms/astro
```

## Reference

Import `<QueryListener>` from `@datocms/astro` and use it inside your components setup function like this:

```astro
---
import { QueryListener } from '@datocms/astro/QueryListener';
import { executeQuery } from '@datocms/cda-client';
import { DATOCMS_READONLY_API_TOKEN } from 'astro:env/server';

const query = gql`
  query {
    homepage {
      title
    }
  }
`;

const data = await executeQuery(query, { token: DATOCMS_READONLY_API_TOKEN });
---

<h1>{data.homepage.title}</h1>

<QueryListener query={query} channelCreationUrl="/api/realtime-subscriptions" />
```

`channelCreationUrl` is an endpoint of your website, that you create as follows.

## Keep the API token on your server

The browser asks your endpoint for a channel, and the endpoint asks DatoCMS, with the API token. The browser never receives the token. The same endpoint serves your visitors, who get published content, and your editors in Draft Mode, who get drafts.

Add [`datocms-listen`](https://github.com/datocms/datocms-listen#keep-the-api-token-on-your-server) to your project:

```
npm install --save datocms-listen
```

Then create the endpoint. It runs on the server for each request, so the project needs an [adapter](https://docs.astro.build/en/guides/on-demand-rendering/):

```ts
// src/pages/api/realtime-subscriptions.ts
import type { APIRoute } from 'astro';
import { DATOCMS_READONLY_API_TOKEN } from 'astro:env/server';
import { createChannel, RequestRefusedError, TooManyRequestsError } from 'datocms-listen';
// Your function that verifies the Draft Mode cookie. Use the same one in your pages.
import { isDraftModeEnabled } from '../../lib/draftMode';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
  const body = await request.json().catch(() => null);

  if (typeof body?.query !== 'string') {
    return new Response('Invalid request body', { status: 400 });
  }

  try {
    const { url } = await createChannel(body.query, {
      variables: body.variables,
      token: DATOCMS_READONLY_API_TOKEN,
      includeDrafts: isDraftModeEnabled(cookies),
    });

    return Response.json({ url });
  } catch (error) {
    if (error instanceof RequestRefusedError || error instanceof TooManyRequestsError) {
      // The browser tries again after a 429, and stops after another 4xx status
      const retryAfter = error.response.headers.get('Retry-After');

      return new Response(null, {
        status: error.response.status,
        headers: retryAfter ? { 'Retry-After': retryAfter } : {},
      });
    }

    throw error;
  }
};
```

Declare the token as a secret of [`astro:env`](https://docs.astro.build/en/guides/environment-variables/#type-safe-environment-variables):

```js
// astro.config.mjs
import { defineConfig, envField } from 'astro/config';

export default defineConfig({
  // ...
  env: {
    schema: {
      DATOCMS_READONLY_API_TOKEN: envField.string({ context: 'server', access: 'secret' }),
    },
  },
});
```

Some points to know about the endpoint:

- **The endpoint decides what the browser can read.** It accepts any query, so every visitor can read the published content of the project. Take only the query and its variables from the request body, and set `includeDrafts` only from the Draft Mode session.
- **Use the same options as your pages.** If your pages set options such as `excludeInvalid` or `environment`, give them to `createChannel()` too. Make the same access checks too, such as a login: without them, the route gives the content to everyone.
- **Do not cache the response.** The browser must open the channel within 15 seconds, and it asks for a new one each time it reconnects or reloads the page. The component reloads the page when the content changes.

## Initialization options

| prop               | type                                                                                       | required                                          | description                                                                                                           | default                              |
| ------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| query              | string \| [`TypedDocumentNode`](https://github.com/dotansimha/graphql-typed-document-node) | :white_check_mark:                                | The GraphQL query to subscribe                                                                                        |                                      |
| channelCreationUrl | string                                                                                     | unless `token` or `projectId` is set              | The URL of the [endpoint of your website](#keep-the-api-token-on-your-server) that creates the channel                |                                      |
| token              | string                                                                                     | unless `channelCreationUrl` or `projectId` is set | DatoCMS API token to use. It is visible in the HTML of the page: see below                                            |                                      |
| projectId          | string                                                                                     | unless `channelCreationUrl` or `token` is set     | ID of a [public project](#read-a-public-project-with-no-token), to read it with no `token`                            |                                      |
| variables          | Object                                                                                     | :x:                                               | GraphQL variables for the query                                                                                       |                                      |
| includeDrafts      | boolean                                                                                    | :x:                                               | If true, draft records will be returned                                                                               |                                      |
| excludeInvalid     | boolean                                                                                    | :x:                                               | If true, invalid records will be filtered out                                                                         |                                      |
| environment        | string                                                                                     | :x:                                               | The name of the DatoCMS environment where to perform the query (defaults to primary environment)                      |                                      |
| contentLink        | `'v1'` \| `'vercel-v1'`                                                                    | :x:                                               | If true, embed metadata that enable Content Link                                                                      |                                      |
| baseEditingUrl     | string                                                                                     | :x:                                               | The base URL of the DatoCMS project                                                                                   |                                      |
| returnCacheTags    | boolean                                                                                    | :x:                                               | If true, receive the Cache Tags associated with the query                                                             |                                      |
| reconnectionPeriod | number                                                                                     | :x:                                               | In case of network errors, the period (in ms) to wait to reconnect                                                    | 1000                                 |
| reloadDelayMs      | number                                                                                     | :x:                                               | Delay (in ms) before reloading the page after receiving an update. Multiple updates during the delay reset the timer. | 2000                                 |
| baseUrl            | string                                                                                     | :x:                                               | The base URL to use to perform the query                                                                              | `https://graphql-listen.datocms.com` |

With `channelCreationUrl`, the component does not accept `token`, `projectId`, `includeDrafts`, `excludeInvalid`, `environment`, `contentLink`, `baseEditingUrl`, `returnCacheTags` and `baseUrl`: the endpoint chooses the project and sets the options.

The component writes `token` in the HTML of the page, where anyone can read it. Use it only if your website has no server, and so cannot keep a token secret.

## Read a public project with no token

Anyone can read the published content of a public project. Give the ID of the project, and no `token`:

```astro
<QueryListener query={query} projectId="12345" />
```

`includeDrafts` and `contentLink` need a token. To use them, [keep the API token on your server](#keep-the-api-token-on-your-server).
