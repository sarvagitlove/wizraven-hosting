import React from 'react';
import {
  Box,
  VStack,
  Text,
  Heading,
  useColorModeValue,
  Grid,
  Icon,
  Flex,
} from '@chakra-ui/react';
import { FiBook, FiInfo, FiStar, FiSettings, FiHelpCircle } from 'react-icons/fi';
import GettingStarted from './GettingStarted';

const documents = [
  {
    id: 'getting-started',
    title: 'Getting Started',
    description: 'Learn the basics of Wizraven and how to set up your environment',
  icon: FiInfo,
    component: GettingStarted,
  },
  {
    id: 'features',
    title: 'Features & Capabilities',
    description: 'Explore all features and advanced capabilities',
  icon: FiStar,
  },
  {
    id: 'configuration',
    title: 'Configuration Guide',
    description: 'Learn how to configure and customize Wizraven',
  icon: FiSettings,
  },
  {
    id: 'faq',
    title: 'FAQ',
    description: 'Frequently asked questions and troubleshooting',
  icon: FiHelpCircle,
  },
];

interface DocumentationProps {
  selectedDoc?: string;
  onSelectDoc: (docId: string) => void;
}

const Documentation: React.FC<DocumentationProps> = ({ selectedDoc, onSelectDoc }) => {
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const hoverBg = useColorModeValue('gray.50', 'gray.700');

  if (selectedDoc) {
    const doc = documents.find(d => d.id === selectedDoc);
    if (doc?.component) {
      const Component = doc.component;
      return <Component />;
    }
    return (
      <Box p={8}>
        <Text>Documentation coming soon...</Text>
      </Box>
    );
  }

  return (
    <Box maxW="4xl" mx="auto" py={8} px={4}>
      <VStack spacing={8} align="stretch">
        <Box>
          <Heading size="lg" mb={2}>Documentation</Heading>
          <Text color="gray.500">
            Learn everything about using Wizraven for network log analysis
          </Text>
        </Box>

        <Grid
          templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }}
          gap={4}
        >
          {documents.map((doc) => (
            <Box
              key={doc.id}
              p={6}
              bg={bgColor}
              borderRadius="lg"
              border="1px"
              borderColor={borderColor}
              cursor="pointer"
              onClick={() => onSelectDoc(doc.id)}
              _hover={{ bg: hoverBg }}
              transition="all 0.2s"
            >
              <Flex align="center" mb={3}>
                <Icon as={doc.icon} boxSize={5} color="purple.500" mr={3} />
                <Heading size="md">{doc.title}</Heading>
              </Flex>
              <Text color="gray.500" fontSize="sm">
                {doc.description}
              </Text>
            </Box>
          ))}
        </Grid>
      </VStack>
    </Box>
  );
};

export default Documentation;