// Pause state of the live matches, for the match tables and the match page. Refreshed every 15 seconds, only while the
// page is visible and the component shows a live match (hasLiveMatch, to be defined by the component).
export default {
  data() {
    return { livePauses: {}, livePauseTimer: null };
  },
  watch: {
    hasLiveMatch: {
      immediate: true,
      handler(live) {
        clearInterval(this.livePauseTimer);
        this.livePauses = {};
        if (!live) return;
        this.refreshLivePauses();
        this.livePauseTimer = setInterval(() => {
          if (!document.hidden) this.refreshLivePauses();
        }, 15000);
      },
    },
  },
  beforeDestroy() {
    clearInterval(this.livePauseTimer);
  },
  methods: {
    async refreshLivePauses() {
      const pauses = await this.GetLivePauses();
      if (pauses) this.livePauses = pauses;
    },
  },
};
