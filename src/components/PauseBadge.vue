<template>
  <span v-if="large" class="pause-badge">
    <v-alert
      v-if="pause && pause.paused"
      :color="style.color"
      dark
      dense
      class="mb-2 text-left"
      :icon="style.icon"
    >
      <strong>{{ typeLabel }}</strong>
      <span v-if="teamName"> — {{ teamName }}</span>
      <span v-if="elapsed" class="ml-2">
        ({{ $t("Pause.Since", { time: elapsed }) }})
      </span>
    </v-alert>
    <div v-if="hasTactical" class="text-subtitle-2">
      <v-icon small class="mr-1">mdi-timer-outline</v-icon>
      {{ $t("Pause.TacticalTimeouts") }}
      <span v-if="pause.tactical.overtime">({{ $t("Pause.Overtime") }})</span>
      :
      <v-chip
        small
        label
        class="mx-1"
        :color="countColor(pause.tactical.team1)"
        :outlined="pause.tactical.team1.used < pause.tactical.team1.max"
      >
        {{ team1 }} {{ pause.tactical.team1.used }}/{{
          pause.tactical.team1.max
        }}
      </v-chip>
      <v-chip
        small
        label
        class="mx-1"
        :color="countColor(pause.tactical.team2)"
        :outlined="pause.tactical.team2.used < pause.tactical.team2.max"
      >
        {{ team2 }} {{ pause.tactical.team2.used }}/{{
          pause.tactical.team2.max
        }}
      </v-chip>
    </div>
  </span>
  <span v-else class="pause-badge">
    <v-chip
      v-if="pause && pause.paused"
      x-small
      label
      dark
      :color="style.color"
      class="mr-1"
    >
      <v-icon x-small left>{{ style.icon }}</v-icon>
      {{ typeLabel }}<span v-if="teamName">&nbsp;· {{ teamName }}</span>
      <span v-if="elapsed">&nbsp;· {{ elapsed }}</span>
    </v-chip>
    <v-tooltip v-if="hasTactical" bottom>
      <template v-slot:activator="{ on, attrs }">
        <v-chip x-small label outlined v-bind="attrs" v-on="on">
          <v-icon x-small left>mdi-timer-outline</v-icon>
          {{ pause.tactical.team1.used }}/{{ pause.tactical.team1.max }} ·
          {{ pause.tactical.team2.used }}/{{ pause.tactical.team2.max }}
          <span v-if="pause.tactical.overtime">&nbsp;OT</span>
        </v-chip>
      </template>
      <span>
        {{ $t("Pause.TacticalTimeouts") }}
        <span v-if="pause.tactical.overtime">({{ $t("Pause.Overtime") }})</span>
        : {{ team1 }} {{ pause.tactical.team1.used }}/{{
          pause.tactical.team1.max
        }}, {{ team2 }} {{ pause.tactical.team2.used }}/{{
          pause.tactical.team2.max
        }}
      </span>
    </v-tooltip>
  </span>
</template>

<script>
const STYLES = {
  tactical: { color: "orange darken-2", icon: "mdi-timer-pause-outline" },
  technical: { color: "purple darken-1", icon: "mdi-wrench-clock" },
  admin: { color: "grey darken-1", icon: "mdi-shield-account" },
  backup: { color: "grey darken-1", icon: "mdi-backup-restore" },
};

export default {
  name: "PauseBadge",
  props: {
    // { paused, type, team, team_name, since, tactical: { team1: { used, max }, team2, overtime } }
    pause: Object,
    team1: String,
    team2: String,
    large: Boolean,
  },
  data() {
    return { now: Date.now(), ticker: null };
  },
  computed: {
    style() {
      return STYLES[this.pause?.type] || STYLES.admin;
    },
    typeLabel() {
      switch (this.pause?.type) {
        case "tactical":
          return this.$t("Pause.Tactical");
        case "technical":
          return this.$t("Pause.Technical");
        case "backup":
          return this.$t("Pause.Backup");
        default:
          return this.$t("Pause.Admin");
      }
    },
    teamName() {
      if (this.pause?.team === "team1")
        return this.team1 || this.pause.team_name;
      if (this.pause?.team === "team2")
        return this.team2 || this.pause.team_name;
      return "";
    },
    elapsed() {
      if (!this.pause?.paused || !this.pause.since) return "";
      const seconds = Math.max(
        0,
        Math.floor((this.now - new Date(this.pause.since).getTime()) / 1000),
      );
      const m = Math.floor(seconds / 60);
      const s = String(seconds % 60).padStart(2, "0");
      return `${m}:${s}`;
    },
    hasTactical() {
      const t = this.pause?.tactical;
      return !!t && (t.team1.max > 0 || t.team2.max > 0);
    },
  },
  watch: {
    "pause.paused": {
      immediate: true,
      handler(paused) {
        clearInterval(this.ticker);
        this.ticker = null;
        if (paused) {
          this.now = Date.now();
          this.ticker = setInterval(() => (this.now = Date.now()), 1000);
        }
      },
    },
  },
  beforeDestroy() {
    clearInterval(this.ticker);
  },
  methods: {
    countColor(count) {
      if (count.max > 0 && count.used >= count.max) return "red darken-1";
      return "orange darken-2";
    },
  },
};
</script>
