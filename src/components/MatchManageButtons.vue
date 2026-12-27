<template>
  <span v-if="canUnlink || canDelete">
    <v-btn
      v-if="canUnlink"
      outlined
      small
      color="warning"
      class="ma-1"
      @click="unlinkDialog = true"
    >
      <v-icon left small>mdi-link-variant-off</v-icon>
      {{ $t("MatchManage.Unlink") }}
    </v-btn>
    <v-btn
      v-if="canDelete"
      outlined
      small
      color="error"
      class="ma-1"
      @click="deleteDialog = true"
    >
      <v-icon left small>mdi-delete</v-icon>
      {{ $t("MatchManage.Delete") }}
    </v-btn>

    <v-dialog v-model="unlinkDialog" max-width="560">
      <v-card>
        <v-card-title>
          {{ $t("MatchManage.UnlinkTitle", { id: matchInfo.id }) }}
        </v-card-title>
        <v-card-text>{{ $t("MatchManage.UnlinkText") }}</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text :disabled="isWorking" @click="unlinkDialog = false">
            {{ $t("misc.Cancel") }}
          </v-btn>
          <v-btn
            color="warning"
            text
            :loading="isWorking"
            @click="confirmUnlink"
          >
            {{ $t("MatchManage.UnlinkConfirm") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="560">
      <v-card>
        <v-card-title>
          {{ $t("MatchManage.DeleteTitle", { id: matchInfo.id }) }}
        </v-card-title>
        <v-card-text>{{ $t("MatchManage.DeleteText") }}</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text :disabled="isWorking" @click="deleteDialog = false">
            {{ $t("misc.Cancel") }}
          </v-btn>
          <v-btn color="error" text :loading="isWorking" @click="confirmDelete">
            {{ $t("MatchManage.DeleteConfirm") }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="6000">
      {{ snackbarText }}
    </v-snackbar>
  </span>
</template>

<script>
// Actions on a match that also exist once it is over: unlink it from Toornament (admins and owner), delete it with
// everything linked to it (super admins).
export default {
  name: "MatchManageButtons",
  props: {
    matchInfo: Object,
    user: Object,
  },
  data() {
    return {
      unlinkDialog: false,
      deleteDialog: false,
      isWorking: false,
      snackbar: false,
      snackbarText: "",
      snackbarColor: "success",
    };
  },
  computed: {
    canUnlink() {
      return (
        this.matchInfo.toornament_linked &&
        (this.IsAnyAdmin(this.user) || this.user.id == this.matchInfo.user_id)
      );
    },
    canDelete() {
      const { id, end_time, cancelled, forfeit } = this.matchInfo;
      return (
        this.user.super_admin == 1 &&
        id > 0 &&
        Boolean(end_time || cancelled || forfeit)
      );
    },
  },
  methods: {
    showResult(text, color) {
      this.snackbarText = text;
      this.snackbarColor = color;
      this.snackbar = true;
    },
    async confirmUnlink() {
      this.isWorking = true;
      const error = await this.UnlinkMatchFromToornament(this.matchInfo.id);
      this.isWorking = false;
      this.unlinkDialog = false;
      if (error) return this.showResult(error, "error");
      this.showResult(this.$t("MatchManage.Unlinked"), "success");
      this.$emit("changed");
    },
    async confirmDelete() {
      this.isWorking = true;
      const error = await this.DeleteFinishedMatch(this.matchInfo.id);
      this.isWorking = false;
      this.deleteDialog = false;
      if (error) return this.showResult(error, "error");
      this.$router.push("/matches");
    },
  },
};
</script>
