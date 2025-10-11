import React from 'react';
import { Box, Flex, Button, Text, Badge, useColorModeValue } from '@chakra-ui/react';

const Header = () => {
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  return (
    <Box 
      as="header" 
      position="fixed" 
      w="100%" 
      bg={bgColor} 
      borderBottom="1px" 
      borderColor={borderColor}
      px={4}
      py={2}
      zIndex="sticky"
    >
      <Flex justify="space-between" align="center" maxW="7xl" mx="auto">
        <Flex align="center" gap={4}>
          <Text fontSize="2xl" fontWeight="bold" color="purple.600">
            Wizraven
          </Text>
          <Text fontSize="sm" color="gray.600" display={{ base: 'none', md: 'block' }}>
            AI-Powered Network Log Analysis with Cerebras Intelligence
          </Text>
        </Flex>

        <Flex gap={4} align="center">
          <Flex gap={2} display={{ base: 'none', md: 'flex' }}>
            <Badge colorScheme="green" px={2} py={1} borderRadius="full">
              ⚡ Fast Analysis
            </Badge>
            <Badge colorScheme="blue" px={2} py={1} borderRadius="full">
              🔒 Secure Processing
            </Badge>
          </Flex>

          <Flex gap={2}>
            <Button size="sm" variant="ghost" colorScheme="purple">
              Login
            </Button>
            <Button size="sm" colorScheme="purple">
              Sign Up
            </Button>
          </Flex>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Header;