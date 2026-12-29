import type { DistributiveOmit, Options } from 'datocms-listen';

export type QueryListenerOptions<QueryResult, QueryVariables> = DistributiveOmit<
  Options<QueryResult, QueryVariables>,
  | 'onStatusChange'
  | 'onUpdate'
  | 'onChannelError'
  | 'onError'
  | 'onEvent'
  | 'fetcher'
  | 'eventSourceClass'
> & {
  reloadDelayMs?: number;
};
