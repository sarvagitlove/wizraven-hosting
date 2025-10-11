import React from 'react'
import { KeyProvider } from '../context/KeyContext'
import KeyModal from '../components/KeyModal'
import { Container, Heading } from '@chakra-ui/react'

export default function SettingsPage() {
  return (
    <KeyProvider>
      <Container maxW='container.md' py={8}>
        <Heading size='lg' mb={4}>API Key Settings</Heading>
        <KeyModal />
      </Container>
    </KeyProvider>
  )
}
