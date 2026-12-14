import { Cell, Segmented, ListSection } from '@ex-operato/design-kit';

import { DetailPage } from '../components/ui';
import { useApp, setTheme, setTextSize, type TextSize, type ThemeName } from '../state';

const THEMES: { value: ThemeName; label: string }[] = [
  { value: 'light', label: '☀️ Light' },
  { value: 'dark', label: '🌙 Dark' },
  { value: 'royal', label: '👑 Royal' },
];

const TEXT_SIZES: { id: TextSize; label: string; detail: string }[] = [
  { id: 'small', label: 'Small', detail: 'Easier to scan' },
  { id: 'medium', label: 'Medium', detail: 'Default' },
  { id: 'large', label: 'Large', detail: 'Easier to read' },
];

export default function SettingsThemeDetail() {
  const theme = useApp((s) => s.theme);
  const textSize = useApp((s) => s.textSize);
  return (
    <DetailPage id="settings-theme" title="Theme" backLabel="Settings">
      <ListSection
        title="Appearance"
        foot="Royal is a rich violet theme inspired by stained glass."
      >
        <div className="dk-cell">
          <Segmented
            className="of-grow"
            label="Theme"
            value={theme}
            options={THEMES}
            onChange={setTheme}
          />
        </div>
      </ListSection>

      <ListSection title="Text Size">
        {TEXT_SIZES.map((size) => (
          <Cell
            key={size.id}
            title={size.label}
            detail={size.detail}
            checked={textSize === size.id}
            onClick={() => setTextSize(size.id)}
          />
        ))}
      </ListSection>
    </DetailPage>
  );
}
