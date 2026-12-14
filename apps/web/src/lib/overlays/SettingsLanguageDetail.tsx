import { useState } from 'react';
import { Cell, Badge, ListSection } from '@ex-operato/design-kit';

import { showDetail } from '../state';
import { DetailPage } from '../components/ui';

type Language = 'en' | 'es' | 'la';

const LANGUAGES: { id: Language; name: string; nativeName: string; premium?: boolean }[] = [
  { id: 'en', name: 'English', nativeName: 'English' },
  { id: 'es', name: 'Spanish', nativeName: 'Español', premium: true },
  { id: 'la', name: 'Latin', nativeName: 'Latina', premium: true },
];

export default function SettingsLanguageDetail() {
  const [language, setLanguage] = useState<Language>('en');

  function choose(lang: (typeof LANGUAGES)[number]) {
    if (lang.premium) {
      showDetail('premium');
      return;
    }
    setLanguage(lang.id);
  }

  return (
    <DetailPage id="settings-language" title="Language" backLabel="Settings">
      <ListSection
        title="Preferred Language"
        foot="Additional languages are included with Our Father Premium."
      >
        {LANGUAGES.map((lang) => (
          <Cell
            key={lang.id}
            title={lang.name}
            detail={lang.nativeName !== lang.name ? lang.nativeName : undefined}
            value={lang.premium ? <Badge tone="warn">Premium</Badge> : undefined}
            checked={!lang.premium && language === lang.id}
            onClick={() => choose(lang)}
          />
        ))}
      </ListSection>
    </DetailPage>
  );
}
