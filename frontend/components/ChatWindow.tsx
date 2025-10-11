import React, { useState, useEffect } from 'react';
import {
  Box,
  Flex,
  HStack,
  Text,
  useColorModeValue,
  Switch,
  FormControl,
  FormLabel,
  Input,
  Button,
  VStack,
} from '@chakra-ui/react';
import ChatInput from './ChatInput';
import MessageList from './MessageList';
import { useToast } from '@chakra-ui/react';

const ChatWindow: React.FC = () => {
  const bg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const [enhanced, setEnhanced] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const toast = useToast();

  // Add welcome message on mount
  useEffect(() => {
    const welcome = {
      id: 'system-welcome',
      content: `👋 Welcome to Wizraven — your AI-powered Network Assistant.\n\nI specialize in analyzing network logs, configurations, and troubleshooting questions.\n\nYou can paste your logs or ask anything like:\n- "My interface is flapping, how do I investigate?"\n- "BGP neighbor not establishing — what should I check?"\n- "How to detect duplex mismatch from logs?"\n\n🔧 Enter your Cerebras API key below to enable enhanced analysis.\n\nLet's start improving your network reliability — one log at a time 🚀`,
      sender: 'assistant',
      timestamp: new Date(),
      system: true,
    }
    setMessages([welcome])
  }, []);

  const generateDemoResponse = (userInput: string): string => {
    const input = userInput.toLowerCase().trim();
    
    // Greetings
    if (input.match(/^(hi|hello|hey|good morning|good afternoon|good evening)$/)) {
      return `Hello! 👋 Welcome to Wizraven - your AI-powered Network Assistant!\n\n🔧 **What I can help you with:**\n• Network troubleshooting and diagnostics\n• BGP, OSPF, EIGRP routing protocol guidance\n• Switch configuration (VLANs, STP, trunking)\n• Log analysis and pattern recognition\n• Configuration best practices\n• Performance optimization tips\n\n💡 **To unlock Enhanced mode:** Enter your Cerebras API key above for AI-powered responses!\n\nTry asking me about network protocols, configuration questions, or paste your network logs for analysis.`;
    }
    
    // API key questions
    if (input.includes('api key') || input.includes('cerebras') || input.includes('enhanced')) {
      return `🔑 **Getting a Cerebras API Key:**\n\n1. Visit https://console.cerebras.ai\n2. Sign up for a free account\n3. Navigate to API Keys section\n4. Generate a new API key\n5. Copy and paste it in the field above\n\n🚀 **Enhanced Mode Benefits:**\n• AI-powered log analysis\n• Intelligent troubleshooting suggestions\n• Contextual configuration guidance\n• Advanced pattern recognition\n• Real-time networking advice\n\n💰 Cerebras offers free tier credits to get you started!`;
    }
    
    // Wizraven features
    if (input.includes('wizraven') || input.includes('features') || input.includes('what can you do')) {
      return `🧙‍♂️ **Wizraven Features:**\n\n**🔍 Network Analysis:**\n• Intelligent log parsing and analysis\n• Pattern detection in network events\n• Root cause analysis suggestions\n\n**🛠️ Troubleshooting Assistant:**\n• Step-by-step diagnostic guidance\n• Protocol-specific troubleshooting\n• Configuration validation\n\n**📚 Knowledge Base:**\n• Best practices for network design\n• Protocol explanations and examples\n• Common issue resolution guides\n\n**⚡ Real-time Support:**\n• Interactive Q&A for networking topics\n• Log analysis with actionable insights\n• Configuration recommendations\n\nUpgrade to Enhanced mode with a Cerebras API key for AI-powered responses!`;
    }
    
    // BGP questions
    if (input.includes('bgp')) {
      return `🌐 **BGP (Border Gateway Protocol) - The Internet's Routing Protocol**\n\n**Key Concepts:**\n• Path vector protocol for inter-domain routing\n• Uses TCP port 179 for neighbor connections\n• AS (Autonomous System) numbers identify networks\n• Best path selection based on attributes\n\n**Common BGP Tasks:**\n• Establishing peer relationships\n• Route filtering with route-maps\n• Load balancing and traffic engineering\n• Troubleshooting neighbor issues\n\n**Quick Commands:**\n\`show ip bgp summary\` - View neighbor status\n\`show ip bgp\` - Display BGP table\n\`show ip route bgp\` - BGP routes in routing table\n\nNeed help with specific BGP configuration or troubleshooting? Try Enhanced mode!`;
    }
    
    // OSPF questions
    if (input.includes('ospf')) {
      return `🔗 **OSPF (Open Shortest Path First) - Link State Routing**\n\n**Core Features:**\n• Hierarchical design with areas\n• Fast convergence with LSA flooding\n• Supports VLSM and CIDR\n• Authentication support\n\n**OSPF Areas:**\n• Area 0 (Backbone) - Required\n• Regular areas connect to backbone\n• Special areas: Stub, NSSA, Totally Stub\n\n**Key Commands:**\n\`show ip ospf neighbor\` - View adjacencies\n\`show ip ospf database\` - LSA information\n\`show ip ospf interface\` - OSPF interface details\n\n**Troubleshooting Tips:**\n• Check area assignments\n• Verify network types match\n• Ensure hello/dead timers align\n\nFor detailed OSPF analysis, upgrade to Enhanced mode!`;
    }
    
    // Networking news/trends
    if (input.includes('news') || input.includes('trends') || input.includes('latest')) {
      return `📰 **Latest Networking Trends & Technologies (2025):**\n\n**🔥 Hot Topics:**\n• **AI-Driven Network Operations** - Self-healing networks\n• **SASE & Zero Trust** - Secure access service edge\n• **Intent-Based Networking** - Automated policy enforcement\n• **400G/800G Ethernet** - Ultra-high speed connectivity\n• **Network as Code** - Infrastructure automation\n\n**🚀 Emerging Technologies:**\n• **Quantum Networking** - Ultra-secure communications\n• **Edge Computing Integration** - Distributed processing\n• **5G Private Networks** - Enterprise wireless solutions\n• **SD-WAN Evolution** - Cloud-native networking\n\n**📈 Industry Focus:**\n• Network observability and monitoring\n• Sustainable/green networking practices\n• Cloud-native network functions\n\nStay ahead with Wizraven's AI-powered insights in Enhanced mode!`;
    }
    
    // Troubleshooting
    if (input.includes('troubleshoot') || input.includes('problem') || input.includes('issue') || input.includes('help')) {
      return `🔧 **Network Troubleshooting with Wizraven:**\n\n**📋 Systematic Approach:**\n1. **Identify the Problem** - What exactly is failing?\n2. **Gather Information** - Logs, configurations, topology\n3. **Layer-by-Layer Analysis** - Physical → Data Link → Network → Transport\n4. **Implement Solutions** - Test and verify fixes\n\n**🛠️ Common Tools:**\n• \`ping\` & \`traceroute\` - Connectivity testing\n• \`show\` commands - Device status\n• Protocol analyzers - Packet capture\n• Network monitoring - Real-time visibility\n\n**💡 Wizraven Advantage:**\n• Paste your logs for instant pattern analysis\n• Get step-by-step troubleshooting guides\n• AI-powered root cause suggestions (Enhanced mode)\n\nDescribe your network issue or paste logs to get started!`;
    }
    
    // Configuration help
    if (input.includes('config') || input.includes('configure') || input.includes('setup')) {
      return `⚙️ **Network Configuration Best Practices:**\n\n**🔒 Security First:**\n• Use strong passwords and encryption\n• Implement access control lists (ACLs)\n• Enable logging and monitoring\n• Regular backup configurations\n\n**📝 Documentation:**\n• Maintain network diagrams\n• Document IP addressing schemes\n• Record configuration changes\n• Keep vendor contacts handy\n\n**🎯 Common Configurations:**\n• **VLAN Setup** - Segmentation and trunking\n• **Routing Protocols** - OSPF, EIGRP, BGP\n• **QoS Policies** - Traffic prioritization\n• **Port Security** - Access control\n\n**✅ Validation Steps:**\n• Test connectivity end-to-end\n• Verify routing tables\n• Check interface status\n• Monitor performance metrics\n\nFor specific configuration guidance, try Enhanced mode with your Cerebras API key!`;
    }
    
    // Default response for other inputs
    return `🤖 **Wizraven Demo Mode Response**\n\nI received: "${userInput}"\n\n💡 **Try asking me about:**\n• "BGP" or "OSPF" - Protocol information\n• "API key" - How to get Cerebras access\n• "troubleshoot" - Network problem solving\n• "features" - What Wizraven can do\n• "news" - Latest networking trends\n• "config" - Configuration best practices\n\n🚀 **For AI-powered responses:** Enter your Cerebras API key above and switch to Enhanced mode!\n\nPaste network logs, ask technical questions, or describe network issues for intelligent analysis.`;
  };

  const appendMessage = (msg: any) => setMessages((m) => [...m, msg]);

  const handleSend = (text: string, useEnhanced: boolean) => {
    // Add user message
    appendMessage({ 
      id: Date.now().toString(), 
      content: text, 
      sender: 'user', 
      timestamp: new Date() 
    });

    if (!useEnhanced) {
      // Demo mode - intelligent responses
      setTimeout(() => appendMessage({ 
        id: (Date.now()+1).toString(), 
        content: generateDemoResponse(text), 
        sender: 'assistant', 
        timestamp: new Date() 
      }), 500);
      return;
    }

    // Enhanced mode - call backend
    if (!apiKey.trim()) {
      toast({ 
        title: 'API key required', 
        description: 'Please enter your Cerebras API key to use Enhanced mode', 
        status: 'warning', 
        duration: 3000 
      });
      return;
    }

    const body = { 
      text,
      api_key: apiKey.trim()
    };

    console.log('Sending request to backend with API key:', apiKey ? '[PRESENT]' : '[MISSING]');

    fetch('http://localhost:8000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(async (res) => {
        const txt = await res.text();
        if (!res.ok) throw new Error(txt || `status ${res.status}`);
        try { return JSON.parse(txt); } catch { return txt }
      })
      .then((data) => {
        const reply = data.qa_response || data.log_analysis?.root_cause || JSON.stringify(data);
        appendMessage({ 
          id: (Date.now()+2).toString(), 
          content: reply, 
          sender: 'assistant', 
          timestamp: new Date() 
        });
      })
      .catch((err) => {
        console.error('Enhanced chat failed:', err);
        toast({ 
          title: 'Enhanced chat failed', 
          description: String(err), 
          status: 'error', 
          duration: 4000 
        });
        appendMessage({ 
          id: (Date.now()+3).toString(), 
          content: 'Enhanced call failed. Please check your API key and try again.', 
          sender: 'assistant', 
          timestamp: new Date() 
        });
      });
  };

  return (
    <Flex direction="column" h="100vh" bg={useColorModeValue('gray.50', 'gray.900')}>
      {/* Header */}
      <Box 
        px={6} 
        py={4} 
        bg={bg} 
        borderBottom="1px solid" 
        borderColor={borderColor}
        position="sticky"
        top={0}
        zIndex={10}
      >
        <Text fontSize="xl" fontWeight="semibold">Chat</Text>
      </Box>

      {/* Chat Messages Area - Full screen minus header and input */}
      <Box 
        flex="1" 
        overflowY="auto" 
        px={6}
        py={4}
        bg={useColorModeValue('gray.50', 'gray.900')}
      >
        <Box maxW="4xl" mx="auto">
          <MessageList messages={messages} enhanced={enhanced} />
        </Box>
      </Box>

      {/* Bottom Controls Area */}
      <Box 
        px={6} 
        py={4} 
        bg={bg} 
        borderTop="1px solid" 
        borderColor={borderColor}
        position="sticky"
        bottom={0}
        zIndex={10}
      >
        <Box maxW="4xl" mx="auto">
          <VStack spacing={4}>
            {/* API Key and Mode Controls in a single row */}
            <HStack spacing={4} w="full" align="end">
              {/* API Key Input */}
              <Box flex="1">
                <Text fontSize="sm" mb={1} fontWeight="medium" color="gray.600">
                  Cerebras API Key (for Enhanced mode)
                </Text>
                <Input
                  placeholder="Enter your Cerebras API key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  size="md"
                  bg={useColorModeValue('white', 'gray.700')}
                />
              </Box>

              {/* Demo/Enhanced Toggle */}
              <Box>
                <Text fontSize="sm" mb={1} fontWeight="medium" color="gray.600" textAlign="center">
                  Mode
                </Text>
                <FormControl display="flex" alignItems="center" justifyContent="center">
                  <FormLabel htmlFor="mode-toggle" mb="0" mr={2} fontSize="sm">
                    Demo
                  </FormLabel>
                  <Switch 
                    id="mode-toggle" 
                    isChecked={enhanced} 
                    onChange={(e) => setEnhanced(e.target.checked)}
                    isDisabled={!apiKey && enhanced}
                    colorScheme="blue"
                  />
                  <FormLabel mb="0" ml={2} fontSize="sm">
                    Enhanced
                  </FormLabel>
                </FormControl>
              </Box>
            </HStack>

            {/* Chat Input */}
            <Box w="full">
              <ChatInput 
                enhanced={enhanced} 
                onSend={(text: string) => handleSend(text, enhanced)} 
              />
            </Box>
          </VStack>
        </Box>
      </Box>
    </Flex>
  );
};

export default ChatWindow;