import { useState } from 'react';
import { Prose, Stack, Button, PageHead, ListSection } from '@ex-operato/design-kit';

import { DetailPage } from '../components/ui';

type Reading = { label: string; tone: string; ref: string; response?: string; text: string };

const READINGS: Reading[] = [
  {
    label: '1st Reading',
    tone: 'var(--of-accent-gold)',
    ref: '1 Kings 18:20-39',
    text: 'Ahab sent to all the children of Israel and brought the prophets together on Mount Carmel. Elijah stood before all the people and said, "How long will you falter between two opinions? If the Lord is God, follow Him; but if Baal, follow him." The people answered him not a word. Then Elijah said to the people, "I alone am left a prophet of the Lord; but Baal\'s prophets are four hundred and fifty men." Then he said, "Let them give us two bulls. Let them choose one bull for themselves, cut it in pieces, and lay it on the wood, but put no fire under it. I will prepare the other bull and lay it on the wood, but put no fire under it. Then you call on the name of your gods, and I will call on the name of the Lord; and the God who answers by fire, He is God." So all the people answered and said, "It is well spoken." The prophets of Baal called on the name of Baal from morning till noon, saying, "O Baal, hear us!" But there was no voice; no one answered. Then it came to pass at noon, that Elijah mocked them and said, "Cry aloud, for he is a god; either he is meditating, or he is busy, or he is on a journey, or perhaps he is sleeping and must be awakened." So they cried aloud, and cut themselves, as was their custom, with knives and lances, until the blood gushed out on them. And when midday was past, they prophesied until the time of the offering of the evening sacrifice. But there was no voice; no one answered, no one paid attention. Then Elijah said to all the people, "Come near to me." So all the people came near to him. And he repaired the altar of the Lord that was broken down. He took twelve stones, according to the number of the tribes of the sons of Jacob, and built an altar in the name of the Lord; and he made a trench around the altar large enough to hold two seahs of seed. He put the wood in order, cut the bull in pieces, and laid it on the wood, and said, "Fill four waterpots with water, and pour it on the burnt sacrifice and on the wood." Then he said, "Do it a second time," and they did it a second time; and he said, "Do it a third time," and they did it a third time. So the water ran all around the altar; and he also filled the trench with water. And it came to pass, at the time of the offering of the evening sacrifice, that Elijah the prophet came near and said, "Lord God of Abraham, Isaac, and Israel, let it be known this day that You are God in Israel and I am Your servant, and that I have done all these things at Your word. Hear me, O Lord, hear me, that this people may know that You are the Lord God, and that You have turned their hearts back to You again." Then the fire of the Lord fell and consumed the burnt sacrifice, and the wood and the stones and the dust, and it licked up the water that was in the trench. Now when all the people saw it, they fell on their faces; and they said, "The Lord, He is God! The Lord, He is God!"',
  },
  {
    label: 'Responsorial Psalm',
    tone: 'var(--of-success)',
    ref: 'Psalm 16:1-2, 4-5, 8, 11',
    response: 'R. Keep me safe, O God; in you I take refuge.',
    text: [
      'Keep me safe, O God; in you I take refuge.\nI say to the Lord, "You are my Lord; my happiness lies in you alone."',
      'They multiply their sorrows who court other gods.\nI will not pour out libations of blood to such gods,\nnor take their names upon my lips.',
      'O Lord, my allotted portion and my cup,\nyou have made my destiny secure.',
      'I bless the Lord who counsels me;\neven at night my heart exhorts me.',
      'You will show me the path to life,\nabounding joy in your presence,\nthe delights at your right hand forever.',
    ].join('\n\n'),
  },
  {
    label: 'Gospel',
    tone: 'var(--of-secondary)',
    ref: 'Matthew 5:17-19',
    text: 'Jesus said to his disciples: "Do not think that I have come to abolish the law or the prophets. I have come not to abolish but to fulfill. Amen, I say to you, until heaven and earth pass away, not the smallest letter or the smallest part of a letter will pass from the law, until all things have taken place. Therefore, whoever breaks one of the least of these commandments and teaches others to do so will be called least in the Kingdom of heaven. But whoever obeys and teaches these commandments will be called greatest in the Kingdom of heaven."',
  },
];

type Playback = 'idle' | 'playing' | 'finished';

export default function ReadingsDetail() {
  const [playback, setPlayback] = useState<Playback>('idle');

  function listen() {
    if (playback !== 'idle') return;
    setPlayback('playing');
    setTimeout(() => setPlayback('finished'), 3000);
  }

  return (
    <DetailPage id="readings" title="Daily Readings">
      <PageHead small title="Friday, June 12" sub="10th Week in Ordinary Time" />

      {READINGS.map((r) => (
        <ListSection
          key={r.label}
          title={<span style={{ color: r.tone }}>{r.label}</span>}
          foot={r.label === 'Gospel' ? <b>The Gospel of the Lord</b> : undefined}
        >
          <div className="dk-cell of-reading">
            <Prose>
              <h3>{r.ref}</h3>
              {r.response && <blockquote>{r.response}</blockquote>}
              {r.text.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </Prose>
          </div>
        </ListSection>
      ))}

      <Stack gap={12}>
        <Button block disabled={playback === 'playing'} onClick={listen}>
          {playback === 'playing'
            ? '🎧 Playing...'
            : playback === 'finished'
              ? '🎧 ✓ Finished'
              : '🎧 Listen to Readings'}
        </Button>
        <Button variant="plain" onClick={() => alert('Next Sunday readings coming soon!')}>
          Next Sunday's Readings →
        </Button>
      </Stack>
    </DetailPage>
  );
}
