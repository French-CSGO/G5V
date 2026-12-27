<template>
  <v-dialog v-model="dialog" max-width="600px">
    <template v-slot:activator="{ on, attrs }">
      <v-btn color="secondary" v-bind="attrs" v-on="on">
        {{ $t("ToornamentImport.Title") }}
      </v-btn>
    </template>
    <v-card>
      <v-card-title>{{ $t("ToornamentImport.Title") }}</v-card-title>
      <v-card-text>
        <v-alert v-if="error" type="error" dense outlined>{{ error }}</v-alert>
        <v-autocomplete
          v-model="selected"
          :items="items"
          :loading="loading"
          :label="$t('ToornamentImport.Tournament')"
          :no-data-text="$t('ToornamentImport.None')"
          :hint="hint"
          persistent-hint
          clearable
          outlined
          dense
        />
        <v-checkbox
          v-model="showAll"
          :label="$t('ToornamentImport.AllGames')"
          hide-details
          dense
          @change="loadTournaments"
        />
        <v-text-field
          v-model.trim="link"
          class="mt-6"
          :label="$t('ToornamentImport.Link')"
          :hint="$t('ToornamentImport.LinkHint')"
          :disabled="!!selected"
          persistent-hint
          clearable
          outlined
          dense
        />
        <v-switch
          v-model="importTeams"
          :label="$t('Seasons.ImportTeams')"
          hide-details
          dense
        />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn text :disabled="saving" @click="dialog = false">
          {{ $t("misc.Cancel") }}
        </v-btn>
        <v-btn
          color="primary"
          text
          :disabled="!selected && !link"
          :loading="saving"
          @click="importTournament"
        >
          {{ $t("misc.Import") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "ToornamentImportDialog",
  data() {
    return {
      dialog: false,
      loading: false,
      saving: false,
      showAll: false,
      importTeams: true,
      selected: null,
      link: "",
      error: "",
      tournaments: [],
    };
  },
  computed: {
    items() {
      return this.tournaments.map((tournament) => {
        const details = [];
        if (tournament.start_date) {
          details.push(new Date(tournament.start_date).toLocaleDateString());
        }
        if (tournament.imported) {
          details.push(this.$t("ToornamentImport.Imported"));
        }
        return {
          value: tournament.id,
          text: [tournament.name, ...details].join(" · "),
        };
      });
    },
    hint() {
      const chosen = this.tournaments.find((t) => t.id === this.selected);
      return chosen?.imported ? this.$t("ToornamentImport.ImportedHint") : "";
    },
  },
  watch: {
    dialog(isOpen) {
      if (!isOpen) return;
      this.selected = null;
      this.link = "";
      this.loadTournaments();
    },
  },
  methods: {
    async loadTournaments() {
      this.loading = true;
      this.error = "";
      const res = await this.CallPanelApi(
        "get",
        `/seasons/toornament/tournaments${this.showAll ? "?all=1" : ""}`,
      );
      this.loading = false;
      this.tournaments = res.ok ? res.data.tournaments : [];
      if (!res.ok) this.error = res.message;
    },
    async importTournament() {
      this.saving = true;
      this.error = "";
      const res = await this.CallPanelApi("post", "/seasons/challonge", [
        {
          tournament_id: `t:${this.selected || this.link}`,
          import_teams: this.importTeams,
        },
      ]);
      this.saving = false;
      if (!res.ok) {
        this.error = res.message;
        return;
      }
      this.dialog = false;
      this.$emit("imported", res.data.id);
    },
  },
};
</script>
