import React from 'react';
import {
  Box,
  VStack,
  Text,
  List,
  ListItem,
  ListIcon,
  useColorModeValue,
  Icon,
} from '@chakra-ui/react';
import { CheckCircleIcon, ChatIcon, ViewIcon, LockIcon } from '@chakra-ui/icons';

const features = [
  {
    icon: CheckCircleIcon,
    text: 'Real-time log analysis',
  },
  {
    icon: ChatIcon,
    text: 'Interactive conversations',
  },
  {
    icon: ViewIcon,
    text: 'Knowledge base integration',
  },
  {
    icon: LockIcon,
    text: 'Security threat detection',
  },
];

const GettingStarted = () => {
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  return (
    <Box
      maxW="3xl"
      mx="auto"
      p={8}
      bg={bgColor}
      borderRadius="lg"
      border="1px"
      borderColor={borderColor}
      shadow="sm"
    >
      <VStack spacing={6} align="stretch">
        <Text fontSize="2xl" fontWeight="bold" color="purple.600">
          Getting Started
        </Text>

        <Text color="gray.600">
          Enter your Cerebras API key and paste logs or questions to start analyzing with AI-powered insights.
        </Text>

        <List spacing={4}>
          {features.map((feature, index) => (
            <ListItem
              key={index}
              display="flex"
              alignItems="center"
              fontSize="lg"
            >
              <ListIcon as={feature.icon} color="purple.500" boxSize={5} />
              <Text ml={2}>{feature.text}</Text>
            </ListItem>
          ))}
        </List>
      </VStack>
    </Box>
  );
};

export default GettingStarted;