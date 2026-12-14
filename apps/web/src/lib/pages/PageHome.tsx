import { Cell, Badge, PageHead, IconButton, ListSection } from '@ex-operato/design-kit';

import { Glyph } from '../icons';
import { PostCard } from '../components/PostCard';
import { FEED_POSTS, TODAY_SCHEDULE } from '../data';
import { EmojiTile, TextCell } from '../components/ui';
import { showDetail, showParish, useApp, showTodaySaint, openParishPicker } from '../state';

export default function PageHome() {
  const todaySaint = useApp((s) => s.todaySaint);
  const postsEnabled = useApp((s) => s.featureFlags['enable-posts']);
  const saintName = todaySaint?.name ?? 'St. Onuphrius';
  const saintAvatar = todaySaint?.avatar ?? '🕯️';

  return (
    <>
      <PageHead title="Friday, June 12" sub="10th Week in Ordinary Time">
        <IconButton label="Notifications" tinted onClick={() => showDetail('notifications')}>
          {Glyph.bell()}
        </IconButton>
      </PageHead>

      <ListSection>
        <Cell
          lead={<EmojiTile emoji="⛪" color="var(--of-accent-gold)" />}
          title="St. Mary's"
          detail="0.3 mi · Home"
          value={<Badge tone="info">Home</Badge>}
          chevron
          onClick={() => openParishPicker()}
        />
        <Cell
          lead={<EmojiTile emoji={saintAvatar} color="var(--of-accent-gold)" soft />}
          title={`Feast of ${saintName}`}
          chevron
          onClick={showTodaySaint}
        />
      </ListSection>

      <ListSection title="What's On Today">
        <Cell
          lead={<EmojiTile emoji="✝️" />}
          title="Daily Mass"
          detail="12:10 PM · St. Mary's · 0.3 mi"
          value={<Badge tone="warn">Starting soon</Badge>}
          trailing={<span className="dk-btn sm">Go</span>}
          onClick={() => showParish('st-marys')}
        />
        {TODAY_SCHEDULE.map((item) => (
          <Cell
            key={item.title}
            lead={<EmojiTile emoji={item.icon} color={item.color} />}
            title={item.title}
            detail={item.detail}
            value={item.when}
            chevron
            onClick={() => showParish('st-marys')}
          />
        ))}
      </ListSection>

      {postsEnabled ? (
        <>
          <section className="of-feed" aria-label="Parish Feed">
            <div className="dk-list-title">Parish Feed</div>
            {FEED_POSTS.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </section>
        </>
      ) : (
        <>
          <>
            <ListSection title="Daily Scripture">
              <Cell
                lead={<EmojiTile emoji="📖" color="var(--of-accent-gold)" />}
                title="Daily Gospel"
                value="Matthew 5:17-19"
                onClick={() => showDetail('readings')}
              />
              <TextCell className="of-quote">
                "Do not think that I have come to abolish the law or the prophets. I have come not
                to abolish but to fulfill."
              </TextCell>
              <Cell action chevron onClick={() => showDetail('readings')}>
                Read full readings
              </Cell>
            </ListSection>

            <ListSection title="Saint of the Day">
              <Cell
                lead={
                  <EmojiTile emoji={saintAvatar} color="var(--of-accent-gold)" size={44} round />
                }
                title={saintName}
                detail={`Feast Day · ${todaySaint?.feastDate ?? 'June 12'}`}
                onClick={showTodaySaint}
              />
              <TextCell className="of-quote of-clamp">
                "
                {todaySaint?.prayer ??
                  'O St. Onuphrius, you who abandoned all worldly pursuits to seek God alone...'}
                "
              </TextCell>
              <Cell action chevron onClick={showTodaySaint}>
                Read biography & prayer
              </Cell>
            </ListSection>
          </>
        </>
      )}
    </>
  );
}
