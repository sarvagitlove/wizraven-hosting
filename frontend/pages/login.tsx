import {
  Box,
  Container,
  Heading,
  VStack,
  useToast,
} from '@chakra-ui/react';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import LoginForm from '../components/LoginForm';

export default function Login() {
  const router = useRouter();
  const { verified } = router.query;
  const toast = useToast();

  useEffect(() => {
    if (verified === 'true') {
      toast({
        title: "Email verified!",
        description: "Your email has been verified. You can now log in.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
    }
  }, [verified]);

  const handleLoginSuccess = (user: any) => {
    router.push('/'); // Redirect to home page after successful login
  };

  return (
    <Box minH="100vh" bg="linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
      <Container maxW="container.xl" py={12}>
        <VStack spacing={6} textAlign="center" mb={12}>
          <Heading as="h1" size="xl" color="white">
            Login to Wizraven
          </Heading>
          <Box
            bg="white"
            p={8}
            borderRadius="xl"
            boxShadow="xl"
            w="100%"
            maxW="400px"
          >
            <LoginForm onSuccess={handleLoginSuccess} />
          </Box>
        </VStack>
      </Container>
    </Box>
  );
}
