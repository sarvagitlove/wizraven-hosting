import React, { useState, useEffect } from 'react';
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  Input,
  Button,
  VStack,
  useToast,
  Text,
  InputGroup,
  InputRightElement,
  IconButton,
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon } from '@chakra-ui/icons';

interface AIConfigDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  provider: string;
}

export const AIConfigDrawer = ({ isOpen, onClose, provider }: AIConfigDrawerProps) => {
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (isOpen) {
      const savedKey = localStorage.getItem(`${provider.toLowerCase()}_api_key`);
      setApiKey(savedKey || '');
    }
  }, [isOpen, provider]);

  const handleSave = () => {
    if (apiKey) {
      localStorage.setItem(`${provider.toLowerCase()}_api_key`, apiKey);
      toast({
        title: 'API Key Saved',
        description: `Your ${provider} API key has been saved successfully.`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      onClose();
    }
  };

  const handleClear = () => {
    setApiKey('');
    localStorage.removeItem(`${provider.toLowerCase()}_api_key`);
    toast({
      title: 'API Key Cleared',
      description: `Your ${provider} API key has been removed.`,
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose} placement="right">
      <DrawerOverlay />
      <DrawerContent>
        <DrawerCloseButton />
        <DrawerHeader>{provider} Configuration</DrawerHeader>
        <DrawerBody>
          <VStack spacing={4} align="stretch">
            <Text fontSize="sm">
              Enter your {provider} API key to enable enhanced features.
            </Text>
            <InputGroup size="md">
              <Input
                type={showApiKey ? 'text' : 'password'}
                placeholder="Enter API Key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              <InputRightElement>
                <IconButton
                  aria-label={showApiKey ? 'Hide API Key' : 'Show API Key'}
                  icon={showApiKey ? <ViewOffIcon /> : <ViewIcon />}
                  onClick={() => setShowApiKey(!showApiKey)}
                  variant="ghost"
                  size="sm"
                />
              </InputRightElement>
            </InputGroup>
            <Button colorScheme="blue" onClick={handleSave}>
              Save API Key
            </Button>
            <Button variant="outline" onClick={handleClear}>
              Clear API Key
            </Button>
          </VStack>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};