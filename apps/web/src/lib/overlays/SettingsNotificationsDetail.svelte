<script lang="ts">
  import SettingsSubPage from '../components/SettingsSubPage.svelte';
  import SettingsToggle from '../components/SettingsToggle.svelte';

  let push = $state(true);
  let email = $state(false);
  let mass = $state(true);
  let adoration = $state(true);
</script>

<SettingsSubPage id="settings-notifications" title="Notifications">
  <div class="settings-group">
    <div class="settings-group-label">Allow Notifications</div>
    <div class="card">
      <div class="settings-row">
        <span class="settings-row-icon">🔔</span>
        <div class="settings-row-label">Push Notifications</div>
        <SettingsToggle bind:checked={push} label="Push Notifications" />
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">📧</span>
        <div class="settings-row-label">Email Notifications</div>
        <SettingsToggle bind:checked={email} label="Email Notifications" />
      </div>
    </div>
    <div class="settings-group-footer">
      Get schedule changes and announcements from the parishes you follow.
    </div>
  </div>

  <div class="settings-group">
    <div class="settings-group-label">Reminders</div>
    <div class="card">
      <div class="settings-row">
        <span class="settings-row-icon">⛪</span>
        <div class="settings-row-label">Mass Reminders</div>
        <SettingsToggle bind:checked={mass} label="Mass Reminders" />
      </div>
      <div class="settings-row">
        <span class="settings-row-icon">🛐</span>
        <div class="settings-row-label">Adoration Reminders</div>
        <SettingsToggle bind:checked={adoration} label="Adoration Reminders" />
      </div>
      <button type="button" class="settings-row pressable">
        <span class="settings-row-icon">🕐</span>
        <div class="settings-row-label">Reminder Time</div>
        <span class="settings-row-value">7:00 AM</span>
        <span class="settings-row-arrow">›</span>
      </button>
    </div>
    <div class="settings-group-footer">
      Reminders are based on your home parish's schedule.
    </div>
  </div>

  <div style="height: 24px;"></div>
</SettingsSubPage>
