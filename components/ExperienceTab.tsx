// Import Modules
/* eslint-disable react/no-array-index-key */
import { BiRightArrow } from 'react-icons/bi';
import { Text, Link, Stack, Tabs, TabList, Tab, TabPanels, TabPanel, List, ListIcon, Skeleton, ListItem, Image, SlideFade, useColorModeValue, useBreakpointValue, useColorMode } from '@chakra-ui/react';

const ExperienceTab = () => {
  const { colorMode } = useColorMode();
  const emphasis = useColorModeValue('teal.500', 'cyan.200');
  const borderColor = useColorModeValue('gray.300', 'gray.600');
  const activeBorderColor = useColorModeValue('teal.500', '#97DFFC');
  const tabMinWidth = useBreakpointValue({ base: '160px', sm: '160px', md: 'auto', lg: 'auto', xl: 'auto' });
  const tabOrientation = useBreakpointValue({ base: 'horizontal', sm: 'horizontal', md: 'vertical', lg: 'vertical', xl: 'vertical' }) ?? ('vertical' as any);

  const ExperiencesList = [
    {
      name: 'PayPay Card',
      url: 'https://www.paypay-card.co.jp/',
      position: 'Senior Frontend Engineer',
      duration: 'Current · Tokyo, Japan',
      subDetail: 'Digital payments',
      roles: [
        <>Building and modernizing frontend experiences in digital payments, with a focus on engineering quality, architecture and AI-assisted development.</>,
        <>Vue.js, Nuxt, TypeScript, automated testing and scalable frontend systems.</>,
      ],
    },
    {
      name: 'Moxie Robots',
      position: 'Founding Frontend Engineer',
      duration: 'Aug 2025 - Jan 2026',
      subDetail: 'AI robotics',
      roles: [
        <>Owned frontend engineering across web, iOS and Android.</>,
        <>Built real-time multimodal AI experiences combining voice streaming, camera-based context, AI-generated responses and interactive animation.</>,
        <>React Native, Next.js, TypeScript, WebRTC, WebSockets, ElevenLabs and Rive.</>,
      ],
    },
    {
      name: 'FamPay',
      url: 'https://fampay.in/',
      position: 'Senior Frontend Engineer',
      duration: 'Oct 2020 - Jul 2025',
      subDetail: 'Consumer fintech (YC S19)',
      logo: `/images/fampay_${colorMode}.png`,
      roles: [
        <>
          Built WebViews and PWAs for
          <Link aria-label="FamPay" href="https://play.google.com/store/apps/details?id=com.fampay.in&hl=en_IN&gl=US" target="_blank" rel="noreferrer">
            {' '}FamPay App{' '}
          </Link>
          serving 2 Million+ users using modern frontend technologies.
        </>,
        <>
          Built and maintained
          <Link variant="primaryLink" href="https://i.imgur.com/0wjhJUa.mp4" target="_blank" rel="noreferrer"        >
            {' '}Explore{' '}
          </Link>
          section which drives the Gamification of the entire application through multiple types of rewards such as Raffles, Spinners, etc.
        </>,
        <>
          Built and maintained
          <Link variant="primaryLink" href="https://gift.fam.cards/" target="_blank" rel="noreferrer"        >
            {' '}Gift a FamCard{' '}
          </Link>
          , Savings Goal,
          <Link variant="primaryLink" href="https://i.imgur.com/2jcyM9w.jpg" target="_blank" rel="noreferrer"        >
            {' '}IPL Predictions{' '}
          </Link>
          , Landing Page and multiple other web projects using React JS and related technologies.
        </>,
        <>
          Worked with the backend team to build and maintain deployment pipelines using Docker and GitLab CI/CD.
        </>,
        <>
          Joined as the first full-time frontend developer; contributed to interviewing, onboarding, code reviews and mentoring.
        </>,
      ],
    },
    {
      name: 'Zuru Tech India',
      url: 'https://zuru.tech/',
      position: 'Frontend Engineer',
      duration: 'Oct 2018 - Oct 2020',
      logo: `/images/zuru_${colorMode}.png`,
      roles: [
        <>
          Creating scalable web applications using React which were implemented inside our
          <Link variant="primaryLink" href="https://www.youtube.com/watch?v=DPdvNVxgQQY" target="_blank" rel="noreferrer"        >
            {' '}Dreamcatcher{' '}
          </Link>
          desktop software using custom chromium headless browser.
        </>,
        <>
          Transition from a Monorepo architecture to a micro-frontend architecture which included 7 services like Assets library, Chat application, etc.
        </>,
        <>
          Maintainer of
          <Link variant="primaryLink" href="https://i.imgur.com/ohp50kK.png" target="_blank" rel="noreferrer"        >
            {' '}Zuru Store{' '}
          </Link>
          which displayed all information about the architectures and buildings. My role was to actively review code, maintain and build new features.
        </>,
        <>
          Contributed in services like Chat System, Asset Library, User Management,
          Notification System and many supporting system using React JS and other frontend technologies interacting with a
          Headless Chromium Browser inside Dreamcatcher written in C++.
        </>,
        <>
          Communicate with the Design team in Italy and Backend Team in India to actively create a performance focused product.
        </>,
      ],
    },
  ];

  return (
    <Tabs id="experienceTabs" orientation={tabOrientation} isLazy>
      <TabList width={{ base: "100%", md: "30%" }} overflowX={{ base: "auto", md: "visible" }} borderColor="transparent">
        {ExperiencesList.map((company) => (
          <Tab
            h="120px"
            boxShadow="none"
            fontSize="smaller"
            minWidth={tabMinWidth}
            flexShrink={0}
            borderColor={borderColor}
            key={`Tab-${company.name}`}
            borderLeftWidth={tabOrientation === 'vertical' ? '4px' : '0'}
            borderBottomWidth={tabOrientation === 'horizontal' ? '4px' : '0'}
            _selected={{
              boxShadow: 'none',
              background: 'whiteAlpha.100',
              borderColor: activeBorderColor,
              borderLeftWidth: tabOrientation === 'vertical' ? '4px' : '0',
              borderBottomWidth: tabOrientation === 'horizontal' ? '4px' : '0',
            }}
          >
            {company.logo ? (
              <Image src={company.logo} alt={company.name} maxWidth="88px" fallback={<Skeleton height="100%" width="100%" />} />
            ) : (
              <Text fontWeight="bold" fontSize="md" whiteSpace="nowrap">{company.name}</Text>
            )}
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {ExperiencesList.map((company) => (
          <TabPanel key={`TabPanel-${company.name}`}>
            <SlideFade offsetY="20px" in>
              <Stack spacing={0}>
                <Text as="span" fontSize="lg" fontWeight="bold" variant="description">
                  {company.position}
                </Text>
                <Text as="span">
                  {company.url ? (
                    <Link href={company.url} aria-label={company.name} rel="noreferrer" target="_blank" fontSize="lg" fontWeight="bold">
                      {company.name}
                    </Link>
                  ) : (
                    <Text as="span" fontSize="lg" fontWeight="bold">{company.name}</Text>
                  )}
                  <Text as="span" textTransform="none" fontSize="small" variant="description">
                    {' '}{company.subDetail}
                  </Text>
                </Text>
                <Text fontSize="smaller">{company.duration}</Text>
              </Stack>
              <List spacing={3} pt={5}>
                {company.roles?.map((roleDesc, idx) => (
                  <ListItem key={idx} fontSize="smaller" display="flex" alignItems="center" justifyContent="flex-start">
                    <ListIcon as={BiRightArrow} color={emphasis} display="block" />
                    <Text as="span" display="block" variant="description">
                      {roleDesc}
                    </Text>
                  </ListItem>
                ))}
              </List>
            </SlideFade>
          </TabPanel>
        ))}
      </TabPanels>
    </Tabs>
  );
};

export default ExperienceTab;
