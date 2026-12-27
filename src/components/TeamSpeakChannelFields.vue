<template>
  <v-row v-if="servers.length">
    <v-col cols="12" class="pb-0 text-subtitle-2">
      {{ $t("TeamSpeak.Title") }}
    </v-col>
    <v-col cols="12" sm="5">
      <v-select
        v-model="serverId"
        :items="servers"
        item-text="name"
        item-value="id"
        :label="$t('TeamSpeak.Server')"
        clearable
        @change="changeServer"
      />
    </v-col>
    <v-col cols="12" sm="7">
      <v-autocomplete
        v-model="channelId"
        :items="channels"
        item-text="path"
        item-value="id"
        :label="$t('TeamSpeak.Channel')"
        :loading="loadingChannels"
        :disabled="!serverId"
        :rules="[(v) => !serverId || !!v || $t('misc.Required')]"
      />
    </v-col>
    <v-col v-if="error" cols="12" class="pt-0">
      <v-alert type="error" dense text>{{ error }}</v-alert>
    </v-col>
  </v-row>
</template>

<script>
/** TeamSpeak channel of a team. Shown to the admins, once a TeamSpeak server is set. */
export default {
  name: "TeamSpeakChannelFields",
  props: { teamId: { type: Number, required: true } },
  data() {
    return {
      servers: [],
      serverId: null,
      channelId: null,
      channels: [],
      loadingChannels: false,
      error: "",
      saved: "",
    };
  },
  async created() {
    const [options, team] = await Promise.all([
      this.CallIntegration("get", "/teamspeak/options"),
      this.CallIntegration("get", `/teamspeak/teams/${this.teamId}`),
    ]);
    if (!options.ok || !team.ok) return;
    this.serverId = team.data.server_id;
    this.channelId = team.data.channel_id;
    this.saved = this.currentChoice();
    this.servers = options.data.servers;
    if (this.serverId) await this.loadChannels();
  },
  methods: {
    currentChoice() {
      return `${this.serverId ?? ""}:${this.channelId ?? ""}`;
    },
    async changeServer() {
      this.channelId = null;
      this.channels = [];
      this.error = "";
      if (this.serverId) await this.loadChannels();
    },
    async loadChannels() {
      const serverId = this.serverId;
      this.loadingChannels = true;
      const res = await this.CallIntegration(
        "get",
        `/teamspeak/servers/${serverId}/channels`,
      );
      // Another server may have been chosen meanwhile.
      if (serverId !== this.serverId) return;
      this.loadingChannels = false;
      if (res.ok) {
        this.channels = res.data.channels;
        return;
      }
      this.error = this.$t("TeamSpeak.LoadError", { error: res.message });
      // The saved channel stays chosen, even if TeamSpeak does not answer.
      if (this.channelId)
        this.channels = [{ id: this.channelId, path: `#${this.channelId}` }];
    },
    /** @returns false if it was refused: the reason is shown. */
    async save() {
      if (!this.servers.length || this.currentChoice() === this.saved)
        return true;
      const res = await this.CallIntegration(
        "put",
        `/teamspeak/teams/${this.teamId}`,
        { server_id: this.serverId, channel_id: this.channelId },
      );
      if (res.ok) {
        this.saved = this.currentChoice();
        return true;
      }
      this.error = res.data?.team
        ? this.$t("TeamSpeak.ChannelUsed", { team: res.data.team })
        : res.message;
      return false;
    },
  },
};
</script>
