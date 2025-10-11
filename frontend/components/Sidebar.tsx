import React, { useEffect, useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  IconButton,
  Text,
  useColorModeValue,
  Collapse,
  Button,
  Tooltip,
  Input,
  InputGroup,
  InputRightElement,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  useDisclosure,
} from '@chakra-ui/react';
import { FiChevronLeft, FiChevronDown, FiMessageSquare, FiHelpCircle, FiStar, FiBook, FiUser, FiKey } from 'react-icons/fi';
import NextLink from 'next/link';

const SidebarSection: React.FC<{
  title: string;
  items: string[];
  isOpen: boolean;
  onToggle: () => void;
  basePath?: string;
}> = ({ title, items, isOpen, onToggle, basePath = '' }) => {
  return (
    <Box mb={2}>
      <HStack justify="space-between" onClick={onToggle} cursor="pointer">
        <Text fontWeight="semibold">{title}</Text>
        <FiChevronDown />
      </HStack>
      <Collapse in={isOpen} animateOpacity>
        <VStack align="start" mt={3} pl={3} spacing={2}>
          {items.map((it) => (
            <NextLink key={it} href={basePath || '#'} passHref legacyBehavior>
              <Button as="a" variant="ghost" size="sm">
                {it}
              </Button>
            </NextLink>
          ))}
        </VStack>
      </Collapse>
    </Box>
  );
};

const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [chatOpen, setChatOpen] = useState<boolean>(true);
  const [supportOpen, setSupportOpen] = useState<boolean>(false);
  const [featuresOpen, setFeaturesOpen] = useState<boolean>(false);

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [drawerKey, setDrawerKey] = useState<string>('');
  const [apiKey, setApiKey] = useState<string>('');

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load saved state after mount
  useEffect(() => {
    if (!mounted) return;
    try { 
      setChatOpen(JSON.parse(localStorage.getItem('chatOpen') || 'true'));
      setSupportOpen(JSON.parse(localStorage.getItem('supportOpen') || 'false'));
      setFeaturesOpen(JSON.parse(localStorage.getItem('featuresOpen') || 'false'));
      setDrawerKey(localStorage.getItem('cerebras_api_key') || '');
      setApiKey(localStorage.getItem('cerebras_api_key') || '');
    } catch { 
      // ignore localStorage errors
    }
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const read = () => setApiKey(localStorage.getItem('cerebras_api_key') || '');
    const onStorage = () => read();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [mounted]);

  useEffect(() => { 
    if (mounted) localStorage.setItem('chatOpen', JSON.stringify(chatOpen)); 
  }, [chatOpen, mounted]);
  useEffect(() => { 
    if (mounted) localStorage.setItem('supportOpen', JSON.stringify(supportOpen)); 
  }, [supportOpen, mounted]);
  useEffect(() => { 
    if (mounted) localStorage.setItem('featuresOpen', JSON.stringify(featuresOpen)); 
  }, [featuresOpen, mounted]);

  const bg = useColorModeValue('white', 'gray.800');

  return (
    <Box
      w={collapsed ? '60px' : '280px'}
      minH="100vh"
      bg={bg}
      p={4}
      borderRight="1px solid"
      borderColor={useColorModeValue('gray.200', 'gray.700')}
      flexShrink={0}
      transition="width 200ms ease"
      overflow="hidden"
      position="relative"
    >
      <VStack align="stretch" spacing={6}>
        <HStack justify="space-between" align="center">
          {collapsed ? (
            <Box as="img" src="/logo.svg" alt="Wizraven" boxSize="8" />
          ) : (
            <HStack spacing={3}>
              <Box as="img" src="/logo.svg" alt="Wizraven" boxSize="8" />
              <Text fontWeight="bold">Wizraven</Text>
            </HStack>
          )}
          <IconButton
            aria-label={collapsed ? 'expand sidebar' : 'collapse sidebar'}
            icon={<FiChevronLeft />}
            size="sm"
            onClick={() => setCollapsed((c) => !c)}
            zIndex={1}
          />
        </HStack>

        {/* Sections: render icon-only when collapsed */}
        {collapsed ? (
          <VStack spacing={4} align="center">
            <Tooltip label="Chat" placement="right">
              <IconButton aria-label="chat" as={Button} icon={<FiMessageSquare />} variant="ghost" />
            </Tooltip>
            <Tooltip label="Support" placement="right">
              <IconButton aria-label="support" as={Button} icon={<FiHelpCircle />} variant="ghost" />
            </Tooltip>
            <Tooltip label="Feature Requests" placement="right">
              <IconButton aria-label="features" as={Button} icon={<FiStar />} variant="ghost" />
            </Tooltip>
            <Tooltip label="Documentation" placement="right">
              <IconButton aria-label="docs" as={Button} icon={<FiBook />} variant="ghost" />
            </Tooltip>
            <Tooltip label="API Configuration" placement="right">
              <IconButton aria-label="api-config" as={Button} icon={<FiKey />} variant="ghost" onClick={() => { setDrawerKey(localStorage.getItem('cerebras_api_key') || ''); onOpen(); }} />
            </Tooltip>
          </VStack>
        ) : (
          <>
            <SidebarSection title="Chat" items={["New Chat", "Previous Chats"]} isOpen={chatOpen} onToggle={() => setChatOpen((v) => !v)} basePath="/chat" />
            <SidebarSection title="Support" items={["Create Question", "Browse Questions"]} isOpen={supportOpen} onToggle={() => setSupportOpen((v) => !v)} basePath="/support" />
            <SidebarSection title="Feature Requests" items={["New Request", "Browse Requests"]} isOpen={featuresOpen} onToggle={() => setFeaturesOpen((v) => !v)} basePath="/feature-requests" />
            <SidebarSection title="Documentation" items={["Getting Started"]} isOpen={false} onToggle={() => {}} basePath="/docs" />

            {/* API configuration section for enhanced mode */}
            <Box mt={4} p={3} borderRadius="md" border="1px solid" borderColor={useColorModeValue('gray.100','gray.700')}>
              <Text fontSize="sm" fontWeight="semibold" mb={2}>API Configuration</Text>
              <Text fontSize="xs" color="gray.500" mb={2}>Provide Cerebras API key to enable Enhanced mode.</Text>
              <InputGroup size="sm">
                <Input
                  placeholder="Paste Cerebras API key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    // keep both local drawer input and visible apiKey in sync
                    const v = e.target.value
                    setDrawerKey(v)
                    setApiKey(v)
                  }}
                />
                <InputRightElement width="6rem">
                  <Button size="xs" mr={2} onClick={() => {
                    try {
                      if (typeof window !== 'undefined') localStorage.setItem('cerebras_api_key', drawerKey);
                      setApiKey(drawerKey);
                      alert('API key saved to localStorage');
                      // notify same-tab listeners (storage event doesn't fire in same tab)
                      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('cerebras:key-changed', { detail: { present: !!drawerKey } }));
                    } catch {
                      alert('Unable to save API key');
                    }
                  }}>Save</Button>
                  <Button size="xs" colorScheme="red" onClick={() => { 
                    if (typeof window !== 'undefined') localStorage.removeItem('cerebras_api_key'); 
                    setApiKey(''); 
                    setDrawerKey('');
                    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('cerebras:key-changed', { detail: { present: false } })); 
                    alert('API key cleared'); 
                  }}>Clear</Button>
                </InputRightElement>
              </InputGroup>
              <Text fontSize="xs" color="gray.400" mt={2}>{apiKey ? 'Key present' : 'No key set'}</Text>
            </Box>
          </>
        )}

        {/* Drawer for collapsed mode API key management */}
        <Drawer isOpen={isOpen} placement="left" onClose={onClose} size="xs">
          <DrawerOverlay />
          <DrawerContent>
            <DrawerHeader>API Configuration</DrawerHeader>
            <DrawerBody>
              <Text fontSize="sm" mb={2}>Paste your Cerebras API key below to enable Enhanced mode.</Text>
              <Input value={drawerKey} onChange={(e) => setDrawerKey(e.target.value)} placeholder="Cerebras API key" type="password" mb={3} />
            </DrawerBody>
            <DrawerFooter>
              <Button mr={3} onClick={() => { 
                if (typeof window !== 'undefined') localStorage.removeItem('cerebras_api_key'); 
                window.dispatchEvent(new CustomEvent('cerebras:key-changed', { detail: { present: false } })); 
                setDrawerKey(''); 
                setApiKey(''); 
                alert('API key cleared'); 
                onClose(); 
              }}>Clear</Button>
              <Button colorScheme="blue" onClick={() => { 
                try { 
                  if (typeof window !== 'undefined') localStorage.setItem('cerebras_api_key', drawerKey); 
                  setApiKey(drawerKey); 
                  window.dispatchEvent(new CustomEvent('cerebras:key-changed', { detail: { present: !!drawerKey } })); 
                  alert('API key saved'); 
                } catch { 
                  alert('Unable to save API key'); 
                } 
                onClose(); 
              }}>Save</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>

        <Box mt="auto" textAlign={collapsed ? 'center' : 'left'}>
          <Text fontSize="sm" color="gray.500">{collapsed ? ' ' : 'Visitors: 1234'}</Text>
          <HStack mt={3} spacing={2} justify={collapsed ? 'center' : 'flex-start'}>
            {collapsed ? (
              <NextLink href="/login" passHref legacyBehavior>
                <Tooltip label="Account" placement="right">
                  <IconButton as="a" aria-label="account" icon={<FiUser />} variant="ghost" />
                </Tooltip>
              </NextLink>
            ) : (
              <>
                <Button size="sm" variant="outline">Login</Button>
                <Button size="sm" colorScheme="blue">Sign Up</Button>
              </>
            )}
          </HStack>
        </Box>
      </VStack>
    </Box>
  );
};

export default Sidebar;