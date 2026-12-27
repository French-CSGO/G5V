<template>
  <div>
    <div class="d-flex align-center mb-2">
      <div class="text-subtitle-1">{{ $t(`Connections.${kind}Title`) }}</div>
      <v-spacer />
      <v-btn small color="primary" @click="openEditor({})">
        <v-icon left small>mdi-plus</v-icon>
        {{ $t("Connections.Add") }}
      </v-btn>
    </div>
    <v-alert v-if="message" :type="messageType" dense text>
      {{ message }}
    </v-alert>
    <v-progress-linear v-if="loading" indeterminate color="primary" />
    <div v-else-if="!items.length" class="grey--text py-2">
      {{ $t("Connections.Empty") }}
    </div>
    <v-list v-else dense>
      <v-list-item v-for="item in items" :key="item.id" class="px-0">
        <v-list-item-content>
          <v-list-item-title>
            {{ item.name }}
            <v-chip v-if="!item.has_secret" x-small color="error" class="ml-2">
              {{ $t("Connections.NoSecret") }}
            </v-chip>
          </v-list-item-title>
          <v-list-item-subtitle>{{ describe(item) }}</v-list-item-subtitle>
        </v-list-item-content>
        <v-list-item-action class="flex-row align-center">
          <v-btn
            small
            text
            :loading="testing === item.id"
            :disabled="testing !== null"
            @click="testItem(item)"
          >
            {{ $t("Connections.Test") }}
          </v-btn>
          <v-btn
            icon
            :aria-label="$t('Connections.Edit')"
            @click="openEditor(item)"
          >
            <v-icon small>mdi-pencil</v-icon>
          </v-btn>
          <v-btn
            icon
            :aria-label="$t('misc.Delete')"
            @click="itemToDelete = item"
          >
            <v-icon small>mdi-delete</v-icon>
          </v-btn>
        </v-list-item-action>
      </v-list-item>
    </v-list>

    <v-dialog v-model="editorOpen" max-width="520px" persistent>
      <v-card>
        <v-card-title>
          {{ $t(edited.id ? "Connections.Edit" : "Connections.Add") }}
        </v-card-title>
        <v-card-text>
          <v-alert v-if="editorError" type="error" dense text>
            {{ editorError }}
          </v-alert>
          <v-form ref="editorForm" @submit.prevent="saveItem">
            <v-text-field
              v-for="field in definition.fields"
              :key="field.key"
              v-model="edited[field.key]"
              :label="$t(`Connections.${field.key}`)"
              :type="field.type || 'text'"
              :placeholder="field.placeholder"
              :rules="[(v) => !!v || $t('misc.Required')]"
            />
            <v-text-field
              v-model="edited.secret"
              :label="$t(`Connections.${definition.secret}`)"
              type="password"
              autocomplete="new-password"
              :hint="edited.has_secret ? $t('Connections.SecretHint') : ''"
              persistent-hint
              :rules="[(v) => !!v || edited.has_secret || $t('misc.Required')]"
            />
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text :disabled="saving" @click="editorOpen = false">
            {{ $t("misc.Cancel") }}
          </v-btn>
          <v-btn color="primary" text :loading="saving" @click="saveItem">
            {{ $t("misc.Save") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog :value="itemToDelete !== null" max-width="480px" persistent>
      <v-card v-if="itemToDelete">
        <v-card-title>
          {{ $t("Connections.DeleteTitle", { name: itemToDelete.name }) }}
        </v-card-title>
        <v-card-text>{{ $t(`Connections.${kind}Delete`) }}</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text @click="itemToDelete = null">
            {{ $t("misc.Cancel") }}
          </v-btn>
          <v-btn color="error" text @click="deleteItem">
            {{ $t("misc.Delete") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
const DEFINITIONS = {
  panels: {
    path: "/pterodactyl/panels",
    secret: "api_key",
    fields: [
      { key: "name" },
      { key: "url", placeholder: "https://panel.example.com" },
    ],
    defaults: {},
  },
  teamspeak: {
    path: "/teamspeak/servers",
    secret: "password",
    fields: [
      { key: "name" },
      { key: "host" },
      { key: "query_port", type: "number" },
      { key: "voice_port", type: "number" },
      { key: "login" },
    ],
    defaults: { query_port: 10011, voice_port: 9987, login: "serveradmin" },
  },
};

/** Pterodactyl panels or TeamSpeak servers, for the super admins. */
export default {
  name: "ConnectionsManager",
  props: { kind: { type: String, required: true } },
  data() {
    return {
      items: [],
      loading: true,
      message: "",
      messageType: "success",
      testing: null,
      editorOpen: false,
      editorError: "",
      edited: {},
      saving: false,
      itemToDelete: null,
    };
  },
  computed: {
    definition() {
      return DEFINITIONS[this.kind];
    },
  },
  async created() {
    await this.loadItems();
  },
  methods: {
    describe(item) {
      if (this.kind === "panels") return item.url;
      return `${item.host} · ${item.login} · ${item.query_port} / ${item.voice_port}`;
    },
    showMessage(type, text) {
      this.messageType = type;
      this.message = text;
    },
    async loadItems() {
      const res = await this.CallIntegration("get", this.definition.path);
      this.loading = false;
      if (res.ok) this.items = res.data.items;
      else this.showMessage("error", res.message);
    },
    openEditor(item) {
      this.edited = { ...this.definition.defaults, ...item, secret: "" };
      this.editorError = "";
      this.editorOpen = true;
      this.$nextTick(() => this.$refs.editorForm?.resetValidation());
    },
    async saveItem() {
      if (!this.$refs.editorForm.validate()) return;
      this.saving = true;
      const { id, secret, ...values } = this.edited;
      const res = await this.CallIntegration(
        id ? "put" : "post",
        this.definition.path + (id ? `/${id}` : ""),
        { ...values, [this.definition.secret]: secret },
      );
      this.saving = false;
      if (!res.ok) {
        this.editorError =
          res.code === "SECRET_REQUIRED"
            ? this.$t("Connections.SecretHint")
            : res.message;
        return;
      }
      this.editorOpen = false;
      this.message = "";
      await this.loadItems();
    },
    async testItem(item) {
      this.testing = item.id;
      const res = await this.CallIntegration(
        "post",
        `${this.definition.path}/${item.id}/test`,
      );
      this.testing = null;
      if (res.ok)
        this.showMessage(
          "success",
          this.$t("Connections.TestOk", {
            name: item.name,
            count: res.data.count,
          }),
        );
      else
        this.showMessage(
          "error",
          this.$t("Connections.TestFailed", {
            name: item.name,
            error: res.message,
          }),
        );
    },
    async deleteItem() {
      const res = await this.CallIntegration(
        "delete",
        `${this.definition.path}/${this.itemToDelete.id}`,
      );
      this.itemToDelete = null;
      if (!res.ok) this.showMessage("error", res.message);
      await this.loadItems();
    },
  },
};
</script>
