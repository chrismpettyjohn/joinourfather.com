import { useState } from 'react';
import {
  Cell,
  Button,
  Accordion,
  SheetHero,
  ListSection,
  AccordionGroup,
} from '@ex-operato/design-kit';

import { navigate } from '../state';
import { TextCell, DetailPage, EmojiTile } from '../components/ui';

const QUESTIONS = [
  {
    question: 'Why do Catholics go to Mass?',
    answer:
      "Mass is the center of Catholic life — a weekly celebration of the Eucharist where Catholics believe bread and wine become the body and blood of Christ. It's a commandment from Jesus himself at the Last Supper.",
  },
  {
    question: 'What happens during Mass?',
    answer:
      'Mass follows a set structure: introductory rites, Scripture readings, a homily, the Creed, the Eucharistic prayer, and communion. The whole service typically lasts about 45–60 minutes.',
  },
  {
    question: 'Can I just visit a church?',
    answer:
      "Absolutely! Churches are open to everyone. You don't need to be Catholic or a member to attend Mass or visit. Just walk in, sit down, and follow along. No one will ask for ID or membership.",
  },
  {
    question: "What's confession?",
    answer:
      "Also called the Sacrament of Reconciliation, confession is a private conversation with a priest where you share where you've fallen short. The priest offers guidance and absolution. It's healing, not judgment.",
  },
  {
    question: 'How is Catholicism different?',
    answer:
      'Catholics trace their faith back 2,000 years to Jesus and the apostles. Key differences include: the Pope as spiritual leader, seven sacraments, devotion to Mary and saints, and belief in the real presence of Christ in the Eucharist.',
  },
];

export default function CuriousDetail() {
  const [introExpanded, setIntroExpanded] = useState(false);

  return (
    <DetailPage id="curious" title="Curious?">
      <SheetHero
        art={<span className="of-hero-emoji">✨</span>}
        title="Welcome, Explorer"
        sub="No pressure. No commitment. Just answers."
      />

      <ListSection title="What is the Catholic Church?">
        <TextCell>
          The Catholic Church is a global community of over a billion people who follow Jesus
          Christ, united by shared beliefs, traditions, and a commitment to love and serve others.
          Founded by Jesus and led by the Pope, it is the oldest continuous Christian institution in
          the world.
        </TextCell>
        {introExpanded ? (
          <TextCell>
            The word "Catholic" means universal. The Church teaches that God's love is for everyone
            — no exception. Catholics believe in the real presence of Jesus in the Eucharist, the
            authority of the Pope as successor to St. Peter, and the importance of both Scripture
            and Sacred Tradition.
          </TextCell>
        ) : (
          <Cell action onClick={() => setIntroExpanded(true)}>
            Learn More →
          </Cell>
        )}
      </ListSection>

      <ListSection title="Common Questions">
        <AccordionGroup>
          {QUESTIONS.map((item) => (
            <Accordion key={item.question} label={item.question}>
              <TextCell>{item.answer}</TextCell>
            </Accordion>
          ))}
        </AccordionGroup>
      </ListSection>

      <Button block onClick={() => navigate('explore')}>
        Find a Parish Near You
      </Button>

      <ListSection>
        <Cell
          lead={<EmojiTile emoji="🕊️" color="var(--of-success)" size={40} />}
          title="RCIA"
          detail="2 parishes near you offer RCIA (the path to becoming Catholic)"
        />
      </ListSection>
    </DetailPage>
  );
}
