<template>
  <div class="py-2">
    <v-progress-linear v-if="loading" indeterminate />
    <span v-else-if="error" class="error--text">{{ error }}</span>
    <span v-else-if="!games.length" class="grey--text">
      {{ $t("Toornament.NoMaps") }}
    </span>
    <div
      v-else
      v-for="game in games"
      :key="game.number"
      class="d-flex align-center py-1"
    >
      <span class="grey--text map-number">{{ game.number }}</span>
      <span class="map-name">{{
        game.map || $t("Toornament.UnknownMap")
      }}</span>
      <span class="font-weight-bold map-score">
        <template v-if="game.status === 'pending'">—</template>
        <template v-else>
          <span :class="resultClass(game, 0)">{{ scoreOf(game, 0) }}</span>
          -
          <span :class="resultClass(game, 1)">{{ scoreOf(game, 1) }}</span>
        </template>
      </span>
      <span class="caption grey--text">
        {{ $t("Toornament.Status_" + game.status) }}
      </span>
    </div>
  </div>
</template>

<script>
export default {
  name: "ToornamentGames",
  props: {
    seasonId: { type: [String, Number], required: true },
    matchId: { type: String, required: true },
  },
  data() {
    return { games: [], loading: true, error: "" };
  },
  async created() {
    const res = await this.CallPanelApi(
      "get",
      `/seasons/${this.seasonId}/toornament/matches/${this.matchId}/games`,
    );
    this.loading = false;
    if (res.ok) this.games = res.data.games;
    else this.error = res.message;
  },
  methods: {
    scoreOf(game, index) {
      return game.opponents[index]?.score ?? 0;
    },
    resultClass(game, index) {
      return game.opponents[index]?.result === "win" ? "success--text" : "";
    },
  },
};
</script>

<style scoped>
.map-number {
  width: 32px;
}
.map-name {
  width: 160px;
}
.map-score {
  width: 80px;
}
</style>
