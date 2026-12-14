import { Cell, Sheet, Stack, Button, SheetHero, ListSection } from '@ex-operato/design-kit';

import { EmojiTile } from '../components/ui';
import { useApp, navigate, hideModal } from '../state';

export default function GiveConfirm() {
  const open = useApp((s) => s.activeModal === 'give-confirm');
  const close = () => hideModal('give-confirm');
  return (
    <Sheet open={open} onClose={close} title="Gift">
      <SheetHero
        art={<EmojiTile emoji="✦" color="var(--of-accent-gold)" size={64} round />}
        title="Thank you!"
        sub="$50.00 to St. Mary's Catholic Church"
      />
      <ListSection>
        <Cell title="Recurring" value="Monthly" />
        <Cell title="Next gift" value="Jul 8, 2026" />
      </ListSection>
      <Stack gap={10}>
        <Button
          block
          onClick={() => {
            close();
            navigate('give');
          }}
        >
          Done
        </Button>
        <Button
          variant="secondary"
          block
          onClick={() => alert('Receipt sent to sarah@example.com')}
        >
          📄 Download Receipt
        </Button>
        <Button
          variant="plain"
          onClick={() => {
            close();
            navigate('settings');
          }}
        >
          Manage recurring gifts
        </Button>
      </Stack>
    </Sheet>
  );
}
