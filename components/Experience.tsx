// Import Modules
import { memo } from 'react';
import { Heading, Text, Stack, Link } from '@chakra-ui/react';

// Import Components
import ExperienceTab from 'components/ExperienceTab';

const DetailSection = () => (
  <Stack width={{ base: '99%', lg: '60%', xl: '75%' }} height="100%" spacing={{ base: 6, xl: 8 }}  >
    <Heading size="2xl" style={{ fontVariantCaps: 'small-caps' }}>
      Experience
    </Heading>
    <Text variant="description">
      I build consumer products across fintech, applied AI and cross-platform software.
      I currently work at{' '}
      <Link href="https://www.paypay-card.co.jp/" target="_blank" rel="noreferrer">
        PayPay Card
      </Link>
      {' '}in Tokyo, Japan.
    </Text>
    <ExperienceTab />
  </Stack>
);

export default memo(DetailSection);
