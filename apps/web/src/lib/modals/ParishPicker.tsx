import { Cell, Sheet, ListSection } from '@ex-operato/design-kit';

import { EmojiTile } from '../components/ui';
import { PARISH_PICKER_ITEMS } from '../data';
import { useApp, navigate, closeParishPicker, selectParishAndClose } from '../state';

const PRIMARY = PARISH_PICKER_ITEMS.filter((p) => p.primary);
const FOLLOWING = PARISH_PICKER_ITEMS.filter((p) => !p.primary);

function ParishCell(props: { parish: (typeof PARISH_PICKER_ITEMS)[number] }) {
  const selectedParish = useApp((s) => s.selectedParish);
  return (
    <Cell
      lead={<EmojiTile emoji="⛪" color={props.parish.gradient} size={40} />}
      title={props.parish.name}
      detail={`${props.parish.distance} · ${props.parish.desc}`}
      checked={selectedParish === props.parish.id}
      onClick={() => selectParishAndClose(props.parish.id)}
    />
  );
}

export default function ParishPicker() {
  const open = useApp((s) => s.activeModal === 'parish-picker');
  return (
    <Sheet open={open} onClose={closeParishPicker} title="Your Parishes">
      <ListSection title="Primary">
        {PRIMARY.map((parish) => (
          <ParishCell key={parish.id} parish={parish} />
        ))}
      </ListSection>
      <ListSection title="Also following">
        {FOLLOWING.map((parish) => (
          <ParishCell key={parish.id} parish={parish} />
        ))}
      </ListSection>
      <ListSection title="Discover more">
        <Cell
          lead={<EmojiTile emoji="✦" color="var(--of-accent-gold)" size={40} soft />}
          title="Find more parishes"
          detail="Browse nearby on the map"
          chevron
          onClick={() => {
            closeParishPicker();
            navigate('explore');
          }}
        />
      </ListSection>
    </Sheet>
  );
}
