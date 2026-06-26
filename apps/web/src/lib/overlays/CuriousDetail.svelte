<script lang="ts">
  import { activeDetail, hideDetail, showDetail, navigate } from '../stores';
</script>

{#if $activeDetail === 'curious'}
<div class="detail-overlay" id="detail-curious">
<div class="detail-header">
  <button class="back-btn" onclick={() => hideDetail('curious')}>←</button>
  <div class="detail-title">Curious?</div>
</div>

<div class="detail-body">
  <div style="background: linear-gradient(180deg, var(--accent-blue-light) 0%, white 100%); text-align: center; padding: 32px 20px 24px;">
    <div style="font-size: 48px; margin-bottom: 8px;">✨</div>
    <div style="font-weight: 700; font-size: 22px; color: var(--primary); margin-bottom: 4px;">Welcome, Explorer</div>
    <div style="font-size: 14px; color: var(--text-secondary);">No pressure. No commitment. Just answers.</div>
  </div>

  <div class="card card-padded" style="margin-top: -8px; position: relative; z-index: 2; background: var(--bg-warm); border: 1.5px solid rgba(212,160,84,0.18);">
    <div style="font-size: 28px;">🛐</div>
    <div style="font-weight: 600; font-size: 15px; color: var(--primary); margin: 6px 0;">What is the Catholic Church?</div>
    <div style="font-size: 14px; color: var(--text-secondary); line-height: 1.7;">The Catholic Church is a global community of over a billion people who follow Jesus Christ, united by shared beliefs, traditions, and a commitment to love and serve others. Founded by Jesus and led by the Pope, it is the oldest continuous Christian institution in the world.</div>
    <div style="margin-top: 10px;">
      <a href="#" onclick={(e) => { e.preventDefault(); e.currentTarget.parentElement.style.display='none'; const next = e.currentTarget.parentElement.nextElementSibling; if (next) next.style.display='block'; }} style="font-size: 14px; font-weight: 600; color: var(--accent-blue); text-decoration: none;">Learn More →</a>
    </div>
  </div>

  <div style="display: none; margin: -8px 16px 0; padding: 16px; background: var(--bg-warm); border: 1.5px solid rgba(212,160,84,0.18); border-radius: var(--radius-sm);">
    <div style="font-size: 14px; color: var(--text-secondary); line-height: 1.7;">The word "Catholic" means universal. The Church teaches that God's love is for everyone — no exception. Catholics believe in the real presence of Jesus in the Eucharist, the authority of the Pope as successor to St. Peter, and the importance of both Scripture and Sacred Tradition.</div>
  </div>

  <div style="padding: 20px 16px 0;">
    <div class="section-title" style="padding: 0; margin-bottom: 10px;">Common Questions</div>
  </div>

  <div class="card" style="margin-bottom: 10px;">
    <div class="schedule-item" style="padding: 14px 16px; border-bottom: 1px solid #F3F4F6; cursor: pointer;" onclick={(e) => { const el = e.currentTarget.querySelector('.qa-answer'); el.style.display = el.style.display === 'none' ? 'block' : 'none'; }}>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">Why do Catholics go to Mass?</div>
        <div class="qa-answer" style="display:none; font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Mass is the center of Catholic life — a weekly celebration of the Eucharist where Catholics believe bread and wine become the body and blood of Christ. It's a commandment from Jesus himself at the Last Supper.</div>
        <div class="qa-summary" style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">It's the center of our faith — a weekly celebration of...</div>
      </div>
      <div style="font-size: 14px; color: var(--text-light);">→</div>
    </div>
    <div class="schedule-item" style="padding: 14px 16px; border-bottom: 1px solid #F3F4F6; cursor: pointer;" onclick={(e) => { const el = e.currentTarget.querySelector('.qa-answer'); el.style.display = el.style.display === 'none' ? 'block' : 'none'; }}>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">What happens during Mass?</div>
        <div class="qa-answer" style="display:none; font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Mass follows a set structure: introductory rites, Scripture readings, a homily, the Creed, the Eucharistic prayer, and communion. The whole service typically lasts about 45–60 minutes.</div>
        <div class="qa-summary" style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">A structured service with readings, prayer, and communion that...</div>
      </div>
      <div style="font-size: 14px; color: var(--text-light);">→</div>
    </div>
    <div class="schedule-item" style="padding: 14px 16px; border-bottom: 1px solid #F3F4F6; cursor: pointer;" onclick={(e) => { const el = e.currentTarget.querySelector('.qa-answer'); el.style.display = el.style.display === 'none' ? 'block' : 'none'; }}>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">Can I just visit a church?</div>
        <div class="qa-answer" style="display:none; font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Absolutely! Churches are open to everyone. You don't need to be Catholic or a member to attend Mass or visit. Just walk in, sit down, and follow along. No one will ask for ID or membership.</div>
        <div class="qa-summary" style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">Absolutely! You're welcome anytime. No membership required.</div>
      </div>
      <div style="font-size: 14px; color: var(--text-light);">→</div>
    </div>
    <div class="schedule-item" style="padding: 14px 16px; border-bottom: 1px solid #F3F4F6; cursor: pointer;" onclick={(e) => { const el = e.currentTarget.querySelector('.qa-answer'); el.style.display = el.style.display === 'none' ? 'block' : 'none'; }}>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">What's confession?</div>
        <div class="qa-answer" style="display:none; font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Also called the Sacrament of Reconciliation, confession is a private conversation with a priest where you share where you've fallen short. The priest offers guidance and absolution. It's healing, not judgment.</div>
        <div class="qa-summary" style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">A private conversation with a priest where you can share...</div>
      </div>
      <div style="font-size: 14px; color: var(--text-light);">→</div>
    </div>
    <div class="schedule-item" style="padding: 14px 16px; cursor: pointer;" onclick={(e) => { const el = e.currentTarget.querySelector('.qa-answer'); el.style.display = el.style.display === 'none' ? 'block' : 'none'; }}>
      <div style="flex: 1;">
        <div style="font-size: 14px; font-weight: 600; color: var(--text);">How is Catholicism different?</div>
        <div class="qa-answer" style="display:none; font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.5;">Catholics trace their faith back 2,000 years to Jesus and the apostles. Key differences include: the Pope as spiritual leader, seven sacraments, devotion to Mary and saints, and belief in the real presence of Christ in the Eucharist.</div>
        <div class="qa-summary" style="font-size: 12px; color: var(--text-secondary); margin-top: 2px;">Catholics trace their faith back 2,000 years to Jesus and...</div>
      </div>
      <div style="font-size: 14px; color: var(--text-light);">→</div>
    </div>
  </div>

  <div style="padding: 8px 16px 0;">
    <button class="btn btn-gold btn-block" onclick={() => navigate('explore')} style="height: 48px; font-size: 15px; border-radius: var(--radius-sm);">Find a Parish Near You</button>
  </div>

  <div style="padding: 16px;">
    <div class="card card-padded" style="background: #ECFDF5; border: 1.5px solid rgba(5,150,105,0.2);">
      <div style="display: flex; align-items: center; gap: 12px;">
        <div style="width: 40px; height: 40px; background: linear-gradient(135deg, var(--success), #34D399); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;">🕊️</div>
        <div>
          <div style="font-weight: 700; font-size: 15px; color: var(--text);">RCIA</div>
          <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.5;">2 parishes near you offer RCIA (the path to becoming Catholic)</div>
        </div>
      </div>
    </div>
  </div>
</div>
</div>
{/if}
