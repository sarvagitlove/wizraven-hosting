import React from 'react';
import { Box, Button, Heading, Text } from '@chakra-ui/react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

type Props = {
  children: React.ReactNode;
  error?: Error;
  reset?: () => void;
};

export default class ErrorBoundary extends React.Component<Props, ErrorBoundaryState> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: !!props.error, error: props.error };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box textAlign="center" py={10} px={6}>
          <Heading
            display="inline-block"
            as="h2"
            size="2xl"
            bgGradient="linear(to-r, red.400, red.600)"
            backgroundClip="text"
          >
            Something went wrong!
          </Heading>
          <Text fontSize="18px" mt={3} mb={2}>
            {this.state.error?.message}
          </Text>
          <Text color="gray.500" mb={6}>
            We're sorry for the inconvenience. Please try again.
          </Text>

          <Button
            colorScheme="red"
            bgGradient="linear(to-r, red.400, red.500, red.600)"
            color="white"
            variant="solid"
            onClick={() => {
              if (this.props.reset) this.props.reset();
              else this.setState({ hasError: false, error: undefined });
            }}
          >
            Try Again
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}