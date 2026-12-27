<template>
  <div v-if="enabled">
    <v-btn
      color="secondary"
      :loading="renting"
      :disabled="renting"
      @click="confirmOpen = true"
    >
      <v-icon left>mdi-cloud-plus-outline</v-icon>
      {{ $t("Dathost.Rent") }}
    </v-btn>
    <v-alert v-if="message" :type="messageType" dense text class="mt-3 mb-0">
      {{ message }}
    </v-alert>
    <v-dialog v-model="confirmOpen" max-width="480px">
      <v-card>
        <v-card-title>{{ $t("Dathost.RentTitle") }}</v-card-title>
        <v-card-text>{{ $t("Dathost.RentText") }}</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text @click="confirmOpen = false">
            {{ $t("misc.Cancel") }}
          </v-btn>
          <v-btn color="primary" text @click="rentServer">
            {{ $t("Dathost.Rent") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
const POLL_MS = 5000;

/** Rents a DatHost server for the match being created. Emits "server-ready" with its ID. */
export default {
  name: "DathostRentButton",
  data() {
    return {
      enabled: false,
      confirmOpen: false,
      renting: false,
      message: "",
      messageType: "info",
      pollTimer: null,
    };
  },
  async created() {
    const res = await this.CallIntegration("get", "/dathost");
    this.enabled = res.ok && res.data.enabled;
  },
  beforeDestroy() {
    clearTimeout(this.pollTimer);
  },
  methods: {
    showResult(type, text) {
      this.renting = false;
      this.messageType = type;
      this.message = text;
    },
    async rentServer() {
      this.confirmOpen = false;
      this.renting = true;
      this.messageType = "info";
      this.message = this.$t("Dathost.Starting");
      const res = await this.CallIntegration("post", "/dathost/servers", {});
      if (res.ok) this.waitForServer(res.data.id);
      else
        this.showResult(
          "error",
          this.$t("Dathost.Failed", { error: res.message }),
        );
    },
    waitForServer(id) {
      this.pollTimer = setTimeout(async () => {
        const res = await this.CallIntegration("get", `/dathost/servers/${id}`);
        if (this._isDestroyed) return;
        if (res.ok && res.data.status === "failed") {
          this.showResult(
            "error",
            this.$t("Dathost.Failed", { error: res.data.message }),
          );
        } else if (res.ok && res.data.status === "ready") {
          this.showResult("success", this.$t("Dathost.Ready"));
          this.$emit("server-ready", id);
        } else this.waitForServer(id);
      }, POLL_MS);
    },
  },
};
</script>
