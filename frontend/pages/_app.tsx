import { ChakraProvider, CSSReset } from '@chakra-ui/react';
import type { AppProps } from 'next/app';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ErrorBoundary from '@/components/ErrorBoundary';
import theme from '../theme';

const queryClient = new QueryClient();

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider theme={theme}>
        <CSSReset />
        <ErrorBoundary error={pageProps.error} reset={() => window.location.reload()}>
          <Component {...pageProps} />
        </ErrorBoundary>
      </ChakraProvider>
    </QueryClientProvider>
  );
}

export default MyApp;
