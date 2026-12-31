import React, { useMemo } from 'react';
import { ApolloClient, ApolloLink, ApolloProvider, InMemoryCache } from '@apollo/client';
import { onError } from '@apollo/client/link/error';
import { getDataFromTree } from '@apollo/client/react/ssr';
import createUploadLink from 'apollo-upload-client/createUploadLink.mjs';
import { backendUrl, demoMode } from '../config';
import paginationField from './paginationField';
import createDemoLink from './demoLink';
import { RouterContext } from 'next/dist/shared/lib/router-context.shared-runtime';

function createClient({ headers, initialState }) {
  return new ApolloClient({
    link: ApolloLink.from([
      onError(({ graphQLErrors, networkError }) => {
        if (graphQLErrors)
          graphQLErrors.forEach(({ message, locations, path }) =>
            console.log(
              `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
            )
          );
        if (networkError)
          console.log(
            `[Network error]: ${networkError}. Backend is unreachable. Is it running?`
          );
      }),
      // No backend configured: serve the sample catalogue locally so the
      // demo storefront works standalone instead of 404ing every query.
      demoMode
        ? createDemoLink()
        : // this uses apollo-link-http under the hood, so all the options here come from that package
          createUploadLink({
            uri: backendUrl,
            fetchOptions: {
              credentials: 'include',
            },
            // pass the headers along from this request. This enables SSR with logged in state
            headers,
          }),
    ]),
    cache: new InMemoryCache({
      typePolicies: {
        Query: {
          fields: {
            allProducts: paginationField(),
          },
        },
      },
    }).restore(initialState || {}),
  });
}

let browserClient;

function initializeApollo(initialState, headers) {
  if (typeof window === 'undefined') {
    // Always create a new client for each server-side request
    return createClient({ headers, initialState });
  }
  if (!browserClient) {
    browserClient = createClient({ headers, initialState });
  }
  return browserClient;
}

export default function withData(App) {
  function WithData({ apolloState, ...props }) {
    const client = useMemo(
      () => initializeApollo(apolloState),
      [apolloState]
    );
    return (
      <ApolloProvider client={client}>
        <App {...props} />
      </ApolloProvider>
    );
  }

  WithData.displayName = `withData(${App.displayName || App.name || 'App'})`;

  WithData.getInitialProps = async (appContext) => {
    const apolloClient = initializeApollo(
      null,
      appContext.ctx.req ? appContext.ctx.req.headers : undefined
    );

    let appProps = {};
    if (App.getInitialProps) {
      appProps = await App.getInitialProps(appContext);
    }

    if (typeof window === 'undefined') {
      try {
        // Render App directly (not AppTree, which is this same HOC and would
        // create a second client, leaving the extracted cache empty).
        await getDataFromTree(
          <RouterContext.Provider value={appContext.router}>
            <ApolloProvider client={apolloClient}>
              <App
                Component={appContext.Component}
                router={appContext.router}
                {...appProps}
              />
            </ApolloProvider>
          </RouterContext.Provider>
        );
      } catch (error) {
        // Prevent Apollo Client GraphQL errors from crashing SSR.
        // Handle them in components via the data.error prop.
        console.error('Error while running `getDataFromTree`', error);
      }
    }

    return {
      ...appProps,
      apolloState: apolloClient.cache.extract(),
    };
  };

  return WithData;
}
