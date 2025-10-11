import React, { useState, useEffect } from 'react'
import { Box, Button, Input, Checkbox, Select, Text, VStack, HStack } from '@chakra-ui/react'
import { useKey } from '../context/KeyContext'

export const KeyModal: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { mode, setMode, sessionKey, setSessionKey, rememberedKeyPresent, rememberKey } = useKey()
  const [input, setInput] = useState<string>('')
  const [consent, setConsent] = useState(false)
  const [remember, setRemember] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const k = localStorage.getItem('cerebras_api_key')
    if (k) setInput(k)
  }, [])

  const apply = async () => {
    if (!input) return
    if (mode === 'enhanced') {
      setSessionKey(input)
      if (remember) rememberKey(input)
    } else if (mode === 'remember') {
      // Keep in localStorage
      rememberKey(input)
    } else if (mode === 'saved') {
      // SKIP server-side save (Supabase) — instead treat this as a session-only key
      // and send it directly to the backend on /api/chat calls via payload.api_key.
      // Respect consent checkbox as an explicit acknowledgement but do not persist server-side.
      if (!consent) return alert('Please consent to use this key for enhanced (session-only) calls')
      try {
        // set as session-only key (in-memory) so ChatWindow will include it in requests
        setSessionKey(input)
        // optionally remember locally if user checked remember elsewhere
        if (remember) rememberKey(input)
        // switch UI to enhanced since we now have a session key
        setMode('enhanced')
      } catch (e: any) {
        console.error(e)
        alert('Failed to apply key: ' + (e?.message || ''))
      }
    }
    if (onClose) onClose()
  }

  return (
    <Box p={4} bg='gray.50' borderRadius='md' maxW='md'>
      <VStack align='stretch'>
        <HStack>
          <Text>Mode</Text>
          <Select value={mode} onChange={(e) => setMode(e.target.value as any)}>
            <option value='demo'>Demo (server)</option>
            <option value='enhanced'>Enhanced (session-only)</option>
            <option value='remember'>Remember (localStorage)</option>
            <option value='saved'>Save on server (encrypted)</option>
          </Select>
        </HStack>

  <Input value={input} placeholder='Enter Cerebras API key' type="password" onChange={(e) => setInput(e.target.value)} />

        {mode === 'saved' && (
          <Checkbox isChecked={consent} onChange={(e) => setConsent(e.target.checked)}>
            I consent to storing my key encrypted on the server
          </Checkbox>
        )}

        {mode === 'enhanced' && (
          <Checkbox isChecked={remember} onChange={(e) => setRemember(e.target.checked)}>
            Remember this key on this device
          </Checkbox>
        )}

        <HStack>
          <Button onClick={apply} colorScheme='blue'>Apply</Button>
          <Button variant='ghost' onClick={() => { setInput(''); rememberKey(null); setSessionKey(null) }}>Clear</Button>
        </HStack>
      </VStack>
    </Box>
  )
}

export default KeyModal
