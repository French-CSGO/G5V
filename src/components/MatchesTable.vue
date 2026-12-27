<template>
  <div>
    <v-data-table
      item-key="name"
      class="elevation-1"
      :loading="isLoading"
      :loading-text="$t('misc.LoadText')"
      :headers="headers"
      :items="matches"
      :options.sync="options"
      :server-items-length="totalMatches"
      ref="MatchesTable"
    >
      <template v-slot:item.id="{ item }">
        <router-link
          :to="{ path: '/match/' + item.id }"
          v-if="item.match_status != 'Cancelled'"
        >
          {{ item.id }}
        </router-link>
        <div v-else>
          {{ item.id }}
        </div>
      </template>
      <template v-slot:item.owner="{ item }">
        <router-link :to="{ path: '/user/' + item.user_id }">
          {{ item.owner }}
        </router-link>
      </template>
      <template v-slot:item.team1_string="{ item }">
        <router-link
          :to="{ path: '/teams/' + item.team1_id }"
          v-if="item.team1_id !== null"
        >
          {{ item.team1_string }}
        </router-link>
        <div v-else>
          {{ item.team1_string }}
        </div>
      </template>
      <template v-slot:item.team2_string="{ item }">
        <router-link
          :to="{ path: '/teams/' + item.team2_id }"
          v-if="item.team2_id !== null"
        >
          {{ item.team2_string }}
        </router-link>
        <div v-else>
          {{ item.team2_string }}
        </div>
      </template>

      <template v-slot:item.ip_string="{ item }">
        <div>
          {{ item.display_name }}
        </div>
      </template>
      <template v-slot:item.match_status="{ item }">
        {{ item.match_status }}
        <div v-if="livePauses[item.id]">
          <PauseBadge
            :pause="livePauses[item.id]"
            :team1="item.team1_string"
            :team2="item.team2_string"
          />
        </div>
      </template>
      <template v-slot:top>
        <div v-if="isMyMatches && isThereCancelledMatches">
          <v-toolbar flat>
            <v-toolbar-title>
              <v-btn primary @click="deleteCancelled" :loading="deletePending">
                {{ $t("Matches.DeleteButton") }}
              </v-btn>
            </v-toolbar-title>
          </v-toolbar>
        </div>
        <div v-else-if="isAdmin">
          <v-toolbar flat>
            <v-toolbar-title>
              <v-btn
                color="warning"
                class="mr-2"
                @click="pauseAllLive"
                :loading="pausePending"
              >
                {{ $t("Matches.PauseAllLive") }}
              </v-btn>
              <v-btn
                color="success"
                @click="unpauseAllLive"
                :loading="unpausePending"
              >
                {{ $t("Matches.UnpauseAllLive") }}
              </v-btn>
            </v-toolbar-title>
          </v-toolbar>
        </div>
        <v-toolbar flat>
          <v-chip
            label
            color="red darken-1"
            class="mr-4"
            :outlined="!liveOnly"
            :text-color="liveOnly ? 'white' : 'red'"
            :input-value="liveOnly"
            @click="liveOnly = !liveOnly"
          >
            <v-icon small left>mdi-access-point</v-icon>
            {{ $t("Matches.LiveOnly") }} ({{ liveCount }})
          </v-chip>
          <v-spacer />
          <TableSearch v-model="search" />
        </v-toolbar>
      </template>
    </v-data-table>
    <v-snackbar v-model="actionSnackbar" timeout="4000">
      {{ actionMessage }}
    </v-snackbar>
  </div>
</template>

<script>
import PauseBadge from "./PauseBadge";
import TableSearch from "./TableSearch";
import livePauses from "@/utils/livePauses";
import { filterBySearch } from "@/utils/tableSearch";
export default {
  components: { PauseBadge, TableSearch },
  mixins: [livePauses],
  props: {
    user: Object,
  },
  data() {
    return {
      matches: [],
      isLoading: true,
      isThereCancelledMatches: false,
      totalMatches: -1,
      options: {},
      deletePending: false,
      pausePending: false,
      unpausePending: false,
      actionSnackbar: false,
      actionMessage: "",
      search: "",
      searchTimer: null,
      liveOnly: false,
      liveCount: 0,
      updateId: 0,
    };
  },
  computed: {
    headers() {
      return [
        {
          text: this.$t("Matches.MatchID"),
          align: "start",
          sortable: true,
          value: "id",
        },
        {
          text: this.$t("Matches.Team1"),
          value: "team1_string",
        },
        {
          text: this.$t("Matches.Team2"),
          value: "team2_string",
        },
        {
          text: this.$t("Matches.Status"),
          value: "match_status",
          sortable: false,
        },
        {
          text: this.$t("Matches.Owner"),
          value: "owner",
        },
      ];
    },
    hasLiveMatch() {
      return this.matches.some((match) => match.is_live);
    },
    isMyMatches() {
      return this.$route.path == "/mymatches";
    },
    isAdmin() {
      return (
        Number(this.user?.admin) === 1 || Number(this.user?.super_admin) === 1
      );
    },
  },
  watch: {
    options: {
      async handler() {
        await this.pageUpdate();
      },
      deep: true,
    },
    // The list is paged here: searched again from the first page, once typing stops.
    search() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(this.showFirstPage, 300);
    },
    liveOnly() {
      this.showFirstPage();
    },
  },
  beforeDestroy() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    showFirstPage() {
      // Changing the page updates the list (see the options watcher).
      if (this.options.page > 1) this.options.page = 1;
      else this.pageUpdate();
    },
    isLiveMatch(match) {
      return (
        match.end_time == null &&
        (match.cancelled == 0 || match.cancelled == null) &&
        match.start_time != null
      );
    },
    async pushMatchData(resultArray) {
      this.isLoading = true;
      let matches = [];
      let matchString;
      let matchbo;
      let team1Score,
        team2Score = 0;
      resultArray.forEach(async (match) => {
        matchbo = `Bo${match.max_maps} - `;
        if (match.max_maps == 1) {
          team1Score =
            match.team1_mapscore == undefined ? 0 : match.team1_mapscore;
          team2Score =
            match.team2_mapscore == undefined ? 0 : match.team2_mapscore;
        } else {
          team1Score = match.team1_score == undefined ? 0 : match.team1_score;
          team2Score = match.team2_score == undefined ? 0 : match.team2_score;
        }
        match.is_live = this.isLiveMatch(match);
        if (match.is_live) {
          matchString = `Live, ${team1Score}:${team2Score} - ${match.team1_string} vs ${match.team2_string}`;
          const seriesScorePlayed =
            (match.team1_series_score || 0) + (match.team2_series_score || 0);
          const remainingMapsAfterThis = Math.max(
            0,
            match.max_maps - seriesScorePlayed - 1,
          );
          const estimate = this.EstimateMatchEndTime(
            team1Score,
            team2Score,
            remainingMapsAfterThis,
          );
          if (estimate != null) {
            matchString += ` - ${this.$t("Match.EstimatedEndTime", {
              minutes: estimate.minutes,
              time: estimate.time,
            })}`;
          }
        } else if (team1Score < team2Score) {
          matchString = `Lost, ${team1Score}:${team2Score} - ${match.team1_string} vs ${match.team2_string}`;
        } else if (team1Score > team2Score) {
          matchString = `Won, ${team1Score}:${team2Score} - ${match.team1_string} vs ${match.team2_string}`;
        } else if (match.cancelled == 1) {
          matchString = "Cancelled";
        } else if (team1Score == team2Score && match.forfeit != 1) {
          matchString = `Tied, ${team1Score}:${team2Score} - ${match.team1_string} vs ${match.team2_string}`;
        } else if (match.winner == match.team1_id) {
          matchString = `Forfeit - ${match.team1_string} win vs ${match.team2_string}`;
        } else if (match.winner == match.team2_id) {
          matchString = `Forfeit - ${match.team1_string} loss vs ${match.team2_string}`;
        }
        match.match_status = matchbo + matchString;
        if (match.cancelled == 1) this.isThereCancelledMatches = true;
        await matches.push(match);
      });
      this.isLoading = false;
      return matches;
    },
    async pageUpdate() {
      const updateId = ++this.updateId;
      let count =
        this.$route.path == "/mymatches"
          ? await this.GetMyMatches()
          : await this.GetAllMatches();
      const { sortBy, sortDesc, page, itemsPerPage } = this.options;
      if (updateId !== this.updateId) return; // A newer update has started since.
      if (typeof count == "string") count = [];
      // The status shown can be searched too, so it is set for all the matches before filtering and paging.
      count = filterBySearch(await this.pushMatchData(count), this.search, [
        "id",
        "team1_string",
        "team2_string",
        "match_status",
        "owner",
      ]);
      // Shown on the "live only" chip: the live matches among those the search keeps.
      this.liveCount = count.filter((match) => match.is_live).length;
      if (this.liveOnly) count = count.filter((match) => match.is_live);
      if (sortBy.length === 1 && sortDesc.length === 1) {
        count = count.sort((a, b) => {
          const sortA = a[sortBy[0]];
          const sortB = b[sortBy[0]];
          if (sortDesc[0]) {
            if (sortA < sortB) return 1;
            if (sortA > sortB) return -1;
            return 0;
          } else {
            if (sortA < sortB) return -1;
            if (sortA > sortB) return 1;
            return 0;
          }
        });
      }
      this.totalMatches = count.length;
      if (itemsPerPage > 0) {
        count = count.slice((page - 1) * itemsPerPage, page * itemsPerPage);
      }
      this.matches = count;
      return;
    },
    async deleteCancelled() {
      this.deletePending = true;
      await this.DeleteMyCancelledMatches();
      this.deletePending = false;
      this.matches = [];
      this.isLoading = true;
      this.isThereCancelledMatches = false;
      await this.pageUpdate();
    },
    async getLiveMatches() {
      let matches = await this.GetAllMatches();
      if (typeof matches == "string") matches = [];
      return matches.filter(this.isLiveMatch);
    },
    async pauseAllLive() {
      this.pausePending = true;
      const liveMatches = await this.getLiveMatches();
      await Promise.all(liveMatches.map((match) => this.PauseMatch(match.id)));
      this.pausePending = false;
      this.actionMessage = this.$t("Matches.PauseAllLiveDone", {
        count: liveMatches.length,
      });
      this.actionSnackbar = true;
    },
    async unpauseAllLive() {
      this.unpausePending = true;
      const liveMatches = await this.getLiveMatches();
      await Promise.all(
        liveMatches.map((match) => this.UnpauseMatch(match.id)),
      );
      this.unpausePending = false;
      this.actionMessage = this.$t("Matches.UnpauseAllLiveDone", {
        count: liveMatches.length,
      });
      this.actionSnackbar = true;
    },
  },
};
</script>
