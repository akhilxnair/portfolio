// Import Modules
import { memo } from 'react';
import { IoMdOpen } from 'react-icons/io';
import { SiJavascript, SiTypescript, SiJest, SiReact, SiNextdotjs, SiNodedotjs } from 'react-icons/si';
import { Heading, Text, List, ListItem, ListIcon, Icon, SimpleGrid, Box, Stack, useColorModeValue, } from '@chakra-ui/react';

// Import Utils
import { professionalYears } from 'utils/HelperFunction';

// Import Types
import { ISkillSetModal } from 'types/Interfaces';

const Detail = ({ onOpen }: ISkillSetModal) => {
  const emphasis: string = useColorModeValue('teal.500', 'cyan.200');
  return (
    <Stack width={{ base: '100%', lg: '70%' }} spacing={{ base: 6, xl: 8 }}>
      <Heading as="h4" size="2xl" letterSpacing={1.8} style={{ fontVariantCaps: 'small-caps' }}      >
        Who am I
      </Heading>
      <Text variant="description">
        Software engineer with over {professionalYears()} years of experience building consumer products
        across fintech, applied AI and mobile platforms.
        My strengths are frontend architecture, cross-platform product development, scalable UI systems and technical leadership.
        <br /><br />
        I have built real-time multimodal AI experiences combining voice, visual context and conversational interactions.
        <br /><br />
        <b>Technical expertise:</b> React, React Native, TypeScript, Vue.js, Nuxt, Next.js, WebRTC, WebSockets,
        LLM APIs, multimodal AI, tool calling, structured outputs, AI evals, MCP, REST/OpenAPI, GraphQL and Docker.
        <br /><br />
        <b>Current technical focus:</b> AI agents, RAG, embeddings, vector databases, LLM observability,
        Python, Go, PostgreSQL, Redis, AWS, Kubernetes and distributed systems.
      </Text>

      <SimpleGrid columns={2} spacing={4}>
        <List spacing={3}>
          <ListItem fontSize="small" display="flex" alignItems="center">
            <ListIcon as={SiJavascript} color={emphasis} fontSize="2em" />
            Javascript
          </ListItem>
          <ListItem fontSize="small" display="flex" alignItems="center">
            <ListIcon as={SiReact} color={emphasis} fontSize="2em" />
            React
          </ListItem>
          <ListItem fontSize="small" display="flex" alignItems="center">
            <ListIcon as={SiNodedotjs} color={emphasis} fontSize="2em" />
            Node
          </ListItem>
        </List>
        <List spacing={3}>
          <ListItem fontSize="small" display="flex" alignItems="center">
            <ListIcon as={SiTypescript} color={emphasis} fontSize="2em" />
            Typescript
          </ListItem>
          <ListItem fontSize="small" display="flex" alignItems="center">
            <ListIcon as={SiNextdotjs} color={emphasis} fontSize="2em" />
            NextJS
          </ListItem>
          <ListItem fontSize="small" display="flex" alignItems="center">
            <ListIcon as={SiJest} color={emphasis} fontSize="2em" />
            Jest
          </ListItem>
        </List>
        <Box>
          <Text as="button" variant="emphasis" fontSize="smaller" textAlign="left" onClick={onOpen}          >
            See my full arsenal <Icon as={IoMdOpen} />
          </Text>
        </Box>
      </SimpleGrid>
    </Stack>
  );
};

export default memo(Detail);
