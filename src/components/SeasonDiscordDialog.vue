<template>
  <v-dialog v-model="open" max-width="640px">
    <template v-slot:activator="{ on, attrs }">
      <v-btn v-bind="attrs" v-on="on">
        <v-icon left>mdi-bullhorn-outline</v-icon>
        {{ $t("SeasonDiscord.Title") }}
      </v-btn>
    </template>
    <v-card>
      <v-card-title>{{ $t("SeasonDiscord.Title") }}</v-card-title>
      <v-card-text>
        <p>{{ $t("SeasonDiscord.Info") }}</p>
        <v-alert v-if="!enabled" type="warning" dense text>
          {{ $t("SeasonDiscord.Disabled") }}
        </v-alert>
        <v-alert v-if="message" :type="messageType" dense text>
          {{ message }}
        </v-alert>
        <div v-for="kind in kinds" :key="kind" class="d-flex align-center">
          <v-text-field
            v-model.trim="channels[kind]"
            :label="$t(`SeasonDiscord.${kind}`)"
            clearable
            :error-messages="
              invalidKind === kind ? [$t('SeasonDiscord.Invalid')] : []
            "
            @input="invalidKind = null"
          />
          <v-btn
            text
            small
            class="ml-2"
            :disabled="!channels[kind] || testing !== null"
            :loading="testing === kind"
            @click="testChannel(kind)"
          >
            {{ $t("Connections.Test") }}
          </v-btn>
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn text @click="open = false">{{ $t("misc.Close") }}</v-btn>
        <v-btn color="primary" text :loading="saving" @click="saveChannels">
          {{ $t("misc.Save") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
/** Discord channels of a season, for the admins. */
export default {
  name: "SeasonDiscordDialog",
  props: { seasonId: { type: Number, required: true } },
  data() {
    return {
      open: false,
      kinds: ["announce", "veto", "schedule", "live", "results"],
      channels: { announce: "", veto: "", schedule: "", live: "", results: "" },
      enabled: true,
      message: "",
      messageType: "success",
      invalidKind: null,
      testing: null,
      saving: false,
    };
  },
  watch: {
    async open(isOpen) {
      if (!isOpen) return;
      this.message = "";
      this.invalidKind = null;
      const res = await this.CallPanelApi("get", this.path());
      if (!res.ok) return this.showMessage("error", res.message);
      const { enabled, ...channels } = res.data;
      this.enabled = enabled;
      this.channels = channels;
    },
  },
  methods: {
    path() {
      return `/seasons/${this.seasonId}/discord`;
    },
    showMessage(type, text) {
      this.messageType = type;
      this.message = text;
    },
    async saveChannels() {
      this.saving = true;
      const res = await this.CallPanelApi("put", this.path(), this.channels);
      this.saving = false;
      this.invalidKind = res.data?.field ?? null;
      if (res.ok) this.showMessage("success", this.$t("SeasonDiscord.Saved"));
      else if (this.invalidKind) this.message = "";
      else this.showMessage("error", res.message);
    },
    async testChannel(kind) {
      this.testing = kind;
      const res = await this.CallPanelApi("post", `${this.path()}/test`, {
        channel: this.channels[kind],
      });
      this.testing = null;
      if (res.ok) {
        this.showMessage("success", this.$t("SeasonDiscord.TestSent"));
      } else if (res.status === 400) {
        this.message = "";
        this.invalidKind = kind;
      } else this.showMessage("error", res.message);
    },
  },
};
</script>
