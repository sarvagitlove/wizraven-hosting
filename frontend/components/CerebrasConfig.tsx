import React, { useState } from 'react';
import {
  Box,
  Input,
  Button,
  Text,
  VStack,
  HStack,
  useColorModeValue,
  IconButton,
  useToast
} from '@chakra-ui/react';
import { CheckIcon, CloseIcon, InfoIcon } from '@chakra-ui/icons';

const CerebrasConfig = () => {
  const [apiKey, setApiKey] = useState('');
  const toast = useToast();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const handleSave = () => {
    if (apiKey) {
      localStorage.setItem('cerebras_api_key', apiKey);
      toast({
        title: 'API Key Saved',
        description: 'Your Cerebras API key has been saved successfully.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleClear = () => {
    setApiKey('');
    localStorage.removeItem('cerebras_api_key');
    toast({
      title: 'API Key Cleared',
      description: 'Your Cerebras API key has been removed.',
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Box
      p={3}
      bg={bgColor}
      borderRadius="md"
      position="fixed"
      top="4rem"
      left="50%"
      transform="translateX(-50%)"
      zIndex="banner"
      boxShadow="sm"
      width="auto"
      maxW="600px"
      border="1px"
      borderColor={borderColor}
      shadow="sm"
    >
      <VStack spacing={4} align="stretch">
        <HStack justify="space-between">
          <Text fontSize="lg" fontWeight="semibold">
            Cerebras AI Configuration
          </Text>
          <IconButton
            aria-label="Info"
            icon={<InfoIcon />}
            size="sm"
            variant="ghost"
          />
        </HStack>

        <Text fontSize="sm" color="gray.600">
          Optional: Enhanced AI responses with your API key
        </Text>

        <Input
          placeholder="API key for enhanced responses (optional)"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          type="password"
        />

        <HStack spacing={2} justify="flex-end">
          <Button
            leftIcon={<CloseIcon />}
            variant="ghost"
            size="sm"
            onClick={handleClear}
          >
            Clear
          </Button>
          <Button
            leftIcon={<CheckIcon />}
            colorScheme="purple"
            size="sm"
            onClick={handleSave}
            isDisabled={!apiKey}
          >
            Save
          </Button>
        </HStack>
      </VStack>
    </Box>
  );
};

export default CerebrasConfig;