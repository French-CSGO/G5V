<template>
  <div>
    <p>{{ $t("ChallongeKeys.Info") }}</p>
    <v-alert v-if="error" type="error" dense text>{{ error }}</v-alert>
    <v-alert v-if="message" type="success" dense text>{{ message }}</v-alert>
    <v-progress-linear v-if="loading" indeterminate color="primary" />
    <template v-else>
      <v-alert v-if="keys.length < 2" type="warning" dense text>
        {{ $t(keys.length ? "ChallongeKeys.NoSpare" : "ChallongeKeys.Empty") }}
      </v-alert>
      <v-list v-if="keys.length" dense>
        <v-list-item v-for="item in keys" :key="item.id" class="px-0">
          <v-list-item-content>
            <v-list-item-title>
              {{ item.label }}
              <v-chip
                x-small
                class="ml-2"
                :color="item.active ? 'success' : undefined"
              >
                {{
                  $t(
                    item.active ? "ChallongeKeys.InUse" : "ChallongeKeys.Spare",
                  )
                }}
              </v-chip>
            </v-list-item-title>
            <v-list-item-subtitle v-if="item.active">
              {{ $t("ChallongeKeys.Requests", { count: requestCount }) }}
              <v-btn x-small text :disabled="!requestCount" @click="resetCount">
                {{ $t("ChallongeKeys.Reset") }}
              </v-btn>
            </v-list-item-subtitle>
          </v-list-item-content>
          <v-list-item-action>
            <v-btn
              icon
              :aria-label="$t('misc.Delete')"
              @click="keyToDelete = item"
            >
              <v-icon small>mdi-delete</v-icon>
            </v-btn>
          </v-list-item-action>
        </v-list-item>
      </v-list>
    </template>

    <v-textarea
      v-model="newKeys"
      :label="$t('ChallongeKeys.Add')"
      :hint="$t('ChallongeKeys.AddHint')"
      persistent-hint
      rows="3"
      auto-grow
      outlined
      autocomplete="off"
      spellcheck="false"
      class="mt-4"
    />
    <v-btn
      color="primary"
      class="mt-2"
      :loading="saving"
      :disabled="!parsedKeys.length"
      @click="addKeys"
    >
      <v-icon left>mdi-plus</v-icon>
      {{ $t("misc.Add") }}
    </v-btn>

    <v-dialog :value="keyToDelete !== null" max-width="480px" persistent>
      <v-card v-if="keyToDelete">
        <v-card-title>
          {{ $t("ChallongeKeys.DeleteTitle", { key: keyToDelete.label }) }}
        </v-card-title>
        <v-card-actions>
          <v-spacer />
          <v-btn text :disabled="saving" @click="keyToDelete = null">
            {{ $t("misc.Cancel") }}
          </v-btn>
          <v-btn color="error" text :loading="saving" @click="deleteKey">
            {{ $t("misc.Delete") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
const PATH = "/settings/challonge/keys";

/** Challonge API keys: the one in use, and the spare ones. For the super admins. */
export default {
  name: "ChallongeKeysManager",
  data() {
    return {
      keys: [],
      requestCount: 0,
      newKeys: "",
      keyToDelete: null,
      loading: true,
      saving: false,
      message: "",
      error: "",
    };
  },
  computed: {
    parsedKeys() {
      return this.newKeys.split(/[\s,;]+/).filter(Boolean);
    },
  },
  async created() {
    await this.callKeys("get", PATH);
    this.loading = false;
  },
  methods: {
    /** @returns the answer, or null if it was refused: the reason is shown. */
    async callKeys(method, path, body) {
      this.error = "";
      this.message = "";
      const res = await this.CallPanelApi(method, path, body);
      if (!res.ok) {
        this.error = res.message;
        return null;
      }
      this.keys = res.data.keys;
      this.requestCount = res.data.request_count;
      return res.data;
    },
    async addKeys() {
      this.saving = true;
      const data = await this.callKeys("post", PATH, { keys: this.parsedKeys });
      this.saving = false;
      if (!data) return;
      this.newKeys = "";
      this.message = this.$t("ChallongeKeys.Added", { count: data.added });
    },
    async resetCount() {
      const res = await this.CallPanelApi("put", "/settings", {
        "challonge.requestCount": "0",
      });
      if (res.ok) this.requestCount = 0;
      else this.error = res.message;
    },
    async deleteKey() {
      this.saving = true;
      await this.callKeys("delete", `${PATH}/${this.keyToDelete.id}`);
      this.saving = false;
      this.keyToDelete = null;
    },
  },
};
</script>
