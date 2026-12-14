import { Stat, StatGrid, SheetHero, ListSection } from '@ex-operato/design-kit';

import { useApp } from '../state';
import { PROFILES } from '../data';
import { TextCell, DetailPage, EmojiTile } from '../components/ui';

/** A parishioner's or a group's profile, opened from the feed. */
export default function ProfileDetail() {
  const id = useApp((s) => s.activeDetail) ?? '';
  const p = PROFILES[id];

  return (
    <DetailPage id={id} title={p?.name ?? 'Profile'}>
      {p && (
        <>
          <SheetHero
            art={<EmojiTile emoji={p.initials} color={p.gradient} size={80} round />}
            title={p.name}
            sub={`${p.parish} · Member since ${p.memberSince}`}
          />
          <ListSection>
            <TextCell>{p.bio}</TextCell>
          </ListSection>
          <StatGrid columns={3} className="of-stats">
            <Stat value={p.posts} label="Posts" />
            <Stat value={p.prayers} label="Prayers" />
            <Stat value={p.events} label="Events" />
          </StatGrid>
          <ListSection title="Recent Activity">
            {p.recentPosts.map((text, i) => (
              <TextCell key={i}>{text}</TextCell>
            ))}
          </ListSection>
        </>
      )}
    </DetailPage>
  );
}
