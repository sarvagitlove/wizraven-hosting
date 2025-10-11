import { Box, Heading, Text, Button } from '@chakra-ui/react';

export default function Error({ statusCode }: { statusCode?: number }) {
  return (
    <Box textAlign="center" py={10} px={6}>
      <Heading
        display="inline-block"
        as="h2"
        size="2xl"
        color="red.500"
      >
        {statusCode ? `${statusCode} Error` : 'An error occurred'}
      </Heading>
      <Text fontSize="18px" mt={3} mb={2}>
        {statusCode === 404 
          ? "Page Not Found" 
          : "Something went wrong"}
      </Text>
      <Text color={'gray.500'} mb={6}>
        {statusCode === 404 
          ? "The page you're looking for doesn't exist." 
          : "We're working to fix the issue."}
      </Text>

      <Button
        colorScheme="blue"
        onClick={() => window.location.href = '/'}
      >
        Go to Home
      </Button>
    </Box>
  );
}

Error.getInitialProps = ({ res, err }: { res?: { statusCode?: number }; err?: { statusCode?: number } }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};