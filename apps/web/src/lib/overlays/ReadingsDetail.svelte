<script lang="ts">
  import { activeDetail, hideDetail } from '../stores';

  // Same `this`-in-an-arrow-function bug as the notifications header: the handler
  // threw before the label ever changed.
  type PlaybackState = 'idle' | 'playing' | 'finished';

  let playback = $state<PlaybackState>('idle');

  const playbackLabel = $derived(
    playback === 'playing'
      ? '🎧 Playing...'
      : playback === 'finished'
        ? '🎧 ✓ Finished'
        : '🎧  Listen to Readings',
  );

  function listen() {
    if (playback !== 'idle') return;

    playback = 'playing';
    setTimeout(() => {
      playback = 'finished';
    }, 3000);
  }
</script>

{#if $activeDetail === 'readings'}
<div class="detail-overlay" id="detail-readings">
<!-- Detail page: Daily Readings -->
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('readings')}>←</button>
  <div class="detail-title">Daily Readings</div>
</div>
<div class="detail-body">
  <!-- Date header -->
  <div style="text-align: center; padding: 24px 20px 16px;">
    <div style="font-weight: 700; font-size: 18px; color: var(--primary);">Friday, June 12</div>
    <div style="font-size: 14px; color: var(--accent-gold); font-weight: 500; margin-top: 4px;">10th Week in Ordinary Time</div>
  </div>

  <!-- 1st Reading -->
  <div class="card card-padded" style="margin: 0 16px 12px; border-left: 4px solid var(--accent-gold);">
    <div style="font-size: 12px; color: var(--accent-gold); text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; margin-bottom: 6px;">1st Reading</div>
    <div style="font-size: 16px; font-weight: 700; color: var(--primary); margin-bottom: 12px;">1 Kings 18:20-39</div>
    <div style="font-size: 15px; color: var(--text); line-height: 1.7;">
      Ahab sent to all the children of Israel and brought the prophets together on Mount Carmel. Elijah stood before all the people and said, "How long will you falter between two opinions? If the Lord is God, follow Him; but if Baal, follow him." The people answered him not a word. Then Elijah said to the people, "I alone am left a prophet of the Lord; but Baal's prophets are four hundred and fifty men." Then he said, "Let them give us two bulls. Let them choose one bull for themselves, cut it in pieces, and lay it on the wood, but put no fire under it. I will prepare the other bull and lay it on the wood, but put no fire under it. Then you call on the name of your gods, and I will call on the name of the Lord; and the God who answers by fire, He is God." So all the people answered and said, "It is well spoken." The prophets of Baal called on the name of Baal from morning till noon, saying, "O Baal, hear us!" But there was no voice; no one answered. Then it came to pass at noon, that Elijah mocked them and said, "Cry aloud, for he is a god; either he is meditating, or he is busy, or he is on a journey, or perhaps he is sleeping and must be awakened." So they cried aloud, and cut themselves, as was their custom, with knives and lances, until the blood gushed out on them. And when midday was past, they prophesied until the time of the offering of the evening sacrifice. But there was no voice; no one answered, no one paid attention. Then Elijah said to all the people, "Come near to me." So all the people came near to him. And he repaired the altar of the Lord that was broken down. He took twelve stones, according to the number of the tribes of the sons of Jacob, and built an altar in the name of the Lord; and he made a trench around the altar large enough to hold two seahs of seed. He put the wood in order, cut the bull in pieces, and laid it on the wood, and said, "Fill four waterpots with water, and pour it on the burnt sacrifice and on the wood." Then he said, "Do it a second time," and they did it a second time; and he said, "Do it a third time," and they did it a third time. So the water ran all around the altar; and he also filled the trench with water. And it came to pass, at the time of the offering of the evening sacrifice, that Elijah the prophet came near and said, "Lord God of Abraham, Isaac, and Israel, let it be known this day that You are God in Israel and I am Your servant, and that I have done all these things at Your word. Hear me, O Lord, hear me, that this people may know that You are the Lord God, and that You have turned their hearts back to You again." Then the fire of the Lord fell and consumed the burnt sacrifice, and the wood and the stones and the dust, and it licked up the water that was in the trench. Now when all the people saw it, they fell on their faces; and they said, "The Lord, He is God! The Lord, He is God!"
    </div>
  </div>

  <!-- Responsorial Psalm -->
  <div class="card card-padded" style="margin: 0 16px 12px; border-left: 4px solid var(--success);">
    <div style="font-size: 12px; color: var(--success); text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; margin-bottom: 6px;">Responsorial Psalm</div>
    <div style="font-size: 16px; font-weight: 700; color: var(--primary); margin-bottom: 8px;">Psalm 16:1-2, 4-5, 8, 11</div>
    <div style="font-size: 14px; font-style: italic; color: var(--accent-gold); font-weight: 600; margin-bottom: 12px; padding: 8px 12px; background: rgba(212,160,84,0.06); border-radius: 8px;">R. Keep me safe, O God; in you I take refuge.</div>
    <div style="font-size: 15px; color: var(--text); line-height: 1.7;">
      Keep me safe, O God; in you I take refuge.<br>
      I say to the Lord, "You are my Lord; my happiness lies in you alone."<br><br>
      They multiply their sorrows who court other gods.<br>
      I will not pour out libations of blood to such gods,<br>
      nor take their names upon my lips.<br><br>
      O Lord, my allotted portion and my cup,<br>
      you have made my destiny secure.<br><br>
      I bless the Lord who counsels me;<br>
      even at night my heart exhorts me.<br><br>
      You will show me the path to life,<br>
      abounding joy in your presence,<br>
      the delights at your right hand forever.
    </div>
  </div>

  <!-- Gospel -->
  <div class="card card-padded" style="margin: 0 16px 12px; border-left: 4px solid var(--secondary);">
    <div style="font-size: 12px; color: var(--secondary); text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; margin-bottom: 6px;">Gospel</div>
    <div style="font-size: 16px; font-weight: 700; color: var(--primary); margin-bottom: 12px;">Matthew 5:17-19</div>
    <div style="font-size: 15px; color: var(--text); line-height: 1.7;">
      Jesus said to his disciples: "Do not think that I have come to abolish the law or the prophets. I have come not to abolish but to fulfill. Amen, I say to you, until heaven and earth pass away, not the smallest letter or the smallest part of a letter will pass from the law, until all things have taken place. Therefore, whoever breaks one of the least of these commandments and teaches others to do so will be called least in the Kingdom of heaven. But whoever obeys and teaches these commandments will be called greatest in the Kingdom of heaven."<br><br><strong>The Gospel of the Lord</strong>
    </div>
  </div>

  <!-- Listen to Readings button -->
  <div style="padding: 4px 16px 8px;">
    <button class="btn btn-gold btn-block" style="font-size: 15px; padding: 14px 24px;" onclick={listen}>{playbackLabel}</button>
  </div>

  <!-- Next Sunday's Readings link -->
  <div style="text-align: center; padding: 8px 16px 32px;">
    <button type="button" class="pressable-inline" onclick={(e) => { e.preventDefault(); alert('Next Sunday readings coming soon!'); }} style="font-size: 14px; color: var(--accent-gold); text-decoration: none; font-weight: 500; cursor: pointer;">Next Sunday's Readings →</button>
  </div>
</div>
  </div>
{/if}
