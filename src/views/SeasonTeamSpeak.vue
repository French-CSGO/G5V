<template>
  <v-container fluid>
    <v-card>
      <v-card-title>
        <v-btn icon :to="`/season/${seasonId}`" exact class="mr-2">
          <v-icon>mdi-arrow-left</v-icon>
        </v-btn>
        {{ seasonName }} — {{ $t("SeasonTeamSpeak.Title") }}
        <v-spacer />
        <v-btn
          color="primary"
          :loading="saving"
          :disabled="loading || !changedRows.length || !isValid"
          @click="saveChannels"
        >
          <v-icon left>mdi-content-save</v-icon>
          {{ $t("misc.Save") }}
          <template v-if="changedRows.length">
            ({{ changedRows.length }})
          </template>
        </v-btn>
      </v-card-title>

      <v-card-text>
        <p>{{ $t("SeasonTeamSpeak.Info") }}</p>
        <v-alert v-if="error" type="error" dense>{{ error }}</v-alert>
        <v-alert v-if="saved" type="success" dense>
          {{ $t("SeasonTeamSpeak.Saved") }}
        </v-alert>
        <v-alert v-if="!loading && !error && !servers.length" type="info" dense>
          {{ $t("SeasonTeamSpeak.NoServer") }}
        </v-alert>

        <template v-if="servers.length">
          <v-row dense align="center" class="mb-2">
            <v-col cols="12" sm="4">
              <v-select
                v-model="commonServer"
                :items="servers"
                item-text="name"
                item-value="id"
                :label="$t('SeasonTeamSpeak.CommonServer')"
                outlined
                dense
                hide-details
              />
            </v-col>
            <v-col cols="12" sm="auto">
              <v-btn
                class="mr-2 my-1"
                :disabled="!commonServer || loading"
                @click="fillServer"
              >
                {{ $t("SeasonTeamSpeak.FillServer") }}
              </v-btn>
              <v-btn
                class="my-1"
                :disabled="!commonServer || loading"
                :loading="matching"
                @click="matchNames"
              >
                <v-icon left>mdi-auto-fix</v-icon>
                {{ $t("SeasonTeamSpeak.MatchNames") }}
              </v-btn>
            </v-col>
            <v-col v-if="matched !== null" cols="12" class="caption">
              {{ $t("SeasonTeamSpeak.Matched", { count: matched }) }}
            </v-col>
          </v-row>

          <v-data-table
            :headers="headers"
            :items="rows"
            :loading="loading"
            :no-data-text="$t('SeasonTeamSpeak.NoTeams')"
            item-key="id"
            hide-default-footer
            :items-per-page="-1"
          >
            <template v-slot:item.name="{ item }">
              <router-link :to="`/teams/${item.id}`">{{
                item.name
              }}</router-link>
            </template>
            <template v-slot:item.serverId="{ item }">
              <v-select
                v-model="item.serverId"
                :items="servers"
                item-text="name"
                item-value="id"
                :aria-label="$t('TeamSpeak.Server')"
                clearable
                dense
                class="server-field"
                @change="changeServer(item)"
              />
            </template>
            <template v-slot:item.channelId="{ item }">
              <v-autocomplete
                v-model="item.channelId"
                :items="channelsOf(item)"
                item-text="path"
                item-value="id"
                :aria-label="$t('TeamSpeak.Channel')"
                :loading="!!channelLoads[item.serverId]"
                :disabled="!item.serverId"
                :error-messages="problems[item.id] || channelError(item)"
                :messages="notices[item.id]"
                clearable
                dense
                class="channel-field"
                @change="saved = false"
              />
            </template>
          </v-data-table>
        </template>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script>
/** Lower case letters and digits only, to compare the names. */
const simplify = (name) =>
  String(name ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");

/** TeamSpeak channel of every team of a season. Admins only. */
export default {
  name: "SeasonTeamSpeak",
  data() {
    return {
      seasonName: "",
      servers: [],
      rows: [],
      /** Teams out of the season that have a channel. */
      others: [],
      channels: {},
      channelErrors: {},
      channelLoads: {},
      commonServer: null,
      matched: null,
      loading: true,
      matching: false,
      saving: false,
      saved: false,
      error: "",
    };
  },
  computed: {
    seasonId() {
      return this.$route.params.id;
    },
    headers() {
      return [
        { text: this.$t("SeasonTeamSpeak.Team"), value: "name" },
        {
          text: this.$t("TeamSpeak.Server"),
          value: "serverId",
          sortable: false,
          width: "30%",
        },
        {
          text: this.$t("TeamSpeak.Channel"),
          value: "channelId",
          sortable: false,
          width: "45%",
        },
      ];
    },
    changedRows() {
      return this.rows.filter((row) => this.keyOf(row) !== row.savedKey);
    },
    /** What prevents each team from being saved. */
    problems() {
      const problems = {};
      const owners = {};
      for (const row of this.rows) {
        if (!row.serverId) continue;
        if (!row.channelId) {
          problems[row.id] = this.$t("SeasonTeamSpeak.ChooseChannel");
          continue;
        }
        const key = this.keyOf(row);
        const owner = owners[key];
        if (owner) {
          problems[row.id] = this.usedBy(owner);
          problems[owner.id] = this.usedBy(row);
        } else owners[key] = row;
      }
      return problems;
    },
    isValid() {
      return !Object.keys(this.problems).length;
    },
    /** Channels taken from a team out of the season. */
    notices() {
      const notices = {};
      for (const row of this.changedRows) {
        const other = this.otherOwner(row);
        if (other)
          notices[row.id] = this.$t("SeasonTeamSpeak.TakenFrom", {
            team: other.name,
          });
      }
      return notices;
    },
  },
  async created() {
    await this.loadSeason();
  },
  methods: {
    keyOf(row) {
      return row.serverId ? `${row.serverId}:${row.channelId ?? ""}` : "";
    },
    usedBy(team) {
      return this.$t("TeamSpeak.ChannelUsed", { team: team.name });
    },
    otherOwner(row) {
      if (!row.channelId) return undefined;
      return this.others.find(
        (team) => `${team.server_id}:${team.channel_id}` === this.keyOf(row),
      );
    },
    async loadSeason() {
      this.loading = true;
      this.error = "";
      const [options, season] = await Promise.all([
        this.CallIntegration("get", "/teamspeak/options"),
        this.CallIntegration("get", `/teamspeak/seasons/${this.seasonId}`),
      ]);
      this.loading = false;
      const failed = [options, season].find((res) => !res.ok);
      if (failed) {
        this.error = failed.message;
        return;
      }
      this.servers = options.data.servers;
      this.seasonName = season.data.season.name;
      this.others = season.data.others;
      this.rows = season.data.teams.map((team) => {
        const row = {
          id: team.id,
          name: team.name,
          tag: team.tag,
          serverId: team.server_id,
          channelId: team.server_id ? team.channel_id : null,
        };
        return { ...row, savedKey: this.keyOf(row) };
      });
      if (!this.commonServer) {
        this.commonServer =
          this.rows.find((row) => row.serverId)?.serverId ??
          this.servers[0]?.id ??
          null;
      }
      for (const id of new Set(this.rows.map((row) => row.serverId)))
        if (id) this.loadChannels(id);
    },
    /** Reads the channels of a server once. */
    loadChannels(serverId) {
      if (this.channels[serverId]) return Promise.resolve();
      if (this.channelLoads[serverId]) return this.channelLoads[serverId];
      const load = this.CallIntegration(
        "get",
        `/teamspeak/servers/${serverId}/channels`,
      ).then((res) => {
        if (res.ok) this.$set(this.channels, serverId, res.data.channels);
        this.$set(this.channelErrors, serverId, res.ok ? "" : res.message);
        this.$delete(this.channelLoads, serverId);
      });
      this.$set(this.channelLoads, serverId, load);
      return load;
    },
    /** The saved channel stays chosen, even if TeamSpeak does not have it. */
    channelsOf(row) {
      const channels = this.channels[row.serverId] || [];
      if (!row.channelId || channels.some((c) => c.id === row.channelId))
        return channels;
      return [...channels, { id: row.channelId, path: `#${row.channelId}` }];
    },
    channelError(row) {
      const error = this.channelErrors[row.serverId];
      return error ? this.$t("TeamSpeak.LoadError", { error }) : "";
    },
    changeServer(row) {
      row.channelId = null;
      this.saved = false;
      if (row.serverId) this.loadChannels(row.serverId);
    },
    fillServer() {
      for (const row of this.rows) {
        if (row.serverId) continue;
        row.serverId = this.commonServer;
        this.changeServer(row);
      }
    },
    /** Gives the teams without a channel the free one that has their name. */
    async matchNames() {
      const serverId = this.commonServer;
      this.matching = true;
      await this.loadChannels(serverId);
      this.matching = false;
      this.saved = false;
      const error = this.channelErrors[serverId];
      this.error = error ? this.$t("TeamSpeak.LoadError", { error }) : "";
      if (error) return;
      const used = new Set(this.rows.map((row) => this.keyOf(row)));
      let count = 0;
      for (const row of this.rows) {
        if (row.channelId || (row.serverId && row.serverId !== serverId))
          continue;
        const free = this.channels[serverId].filter(
          (c) => !used.has(`${serverId}:${c.id}`),
        );
        // The name first. Two channels with the same name: the choice is left.
        for (const name of [row.name, row.tag].map(simplify)) {
          const found = name
            ? free.filter((c) => simplify(c.name) === name)
            : [];
          if (found.length !== 1) continue;
          row.serverId = serverId;
          row.channelId = found[0].id;
          used.add(this.keyOf(row));
          count++;
          break;
        }
      }
      this.matched = count;
    },
    async saveChannels() {
      this.saving = true;
      this.error = "";
      this.matched = null;
      const teams = this.changedRows.map((row) => ({
        id: row.id,
        server_id: row.serverId || null,
        channel_id: row.channelId || null,
      }));
      // A channel taken from another team is given up by it.
      for (const row of this.changedRows) {
        const other = this.otherOwner(row);
        if (other)
          teams.push({ id: other.id, server_id: null, channel_id: null });
      }
      const res = await this.CallIntegration("put", "/teamspeak/teams", {
        teams,
      });
      this.saving = false;
      if (!res.ok) {
        this.error = res.data?.team
          ? this.$t("TeamSpeak.ChannelUsed", { team: res.data.team })
          : res.message;
        return;
      }
      await this.loadSeason();
      this.saved = true;
    },
  },
};
</script>

<style scoped>
.server-field {
  min-width: 140px;
}
.channel-field {
  min-width: 200px;
}
</style>
