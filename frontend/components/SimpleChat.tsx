import { Box, Container, Flex, Text, useColorModeValue } from '@chakra-ui/react'

export default function ChatWindow() {
  const bg = useColorModeValue('white', 'gray.800')

  return (
    <Container maxW="container.xl" p={4}>
      <Flex
        direction="column"
        h="calc(100vh - 200px)"
        maxH="800px"
        bg={bg}
        borderRadius="lg"
        boxShadow="xl"
        overflow="hidden"
      >
        <Box flex="1" p={4}>
          <Text>Chat messages will appear here</Text>
        </Box>
        <Box p={4} borderTop="1px solid" borderColor={useColorModeValue('gray.200', 'gray.600')}>
          <Text>Chat input will go here</Text>
        </Box>
      </Flex>
    </Container>
  )
}