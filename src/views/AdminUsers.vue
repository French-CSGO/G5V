<template>
  <v-container fluid>
    <v-card class="mx-auto">
      <v-card-title class="headline">
        <v-icon left>mdi-account-group</v-icon>
        Gestion des utilisateurs
      </v-card-title>

      <v-progress-linear v-if="loadingUser" indeterminate color="primary" />

      <v-alert v-if="!loadingUser && !isSuperAdmin" type="error">
        Accès réservé aux super-administrateurs.
      </v-alert>

      <template v-if="!loadingUser && isSuperAdmin">
        <v-card-actions class="px-4">
          <v-spacer />
          <v-btn color="primary" @click="openCreate">
            <v-icon left>mdi-account-plus</v-icon>
            {{ $t("PanelUsers.Create") }}
          </v-btn>
        </v-card-actions>
        <v-card-text>
          <v-text-field
            v-model="search"
            label="Rechercher (nom, Steam ID)"
            prepend-icon="mdi-magnify"
            clearable
            @keyup.enter="searchUsers"
            @click:clear="clearSearch"
          />
        </v-card-text>

        <v-data-table
          :headers="headers"
          :items="users"
          :loading="loading"
          :items-per-page="25"
          class="elevation-1"
        >
          <template v-slot:item.super_admin="{ item }">
            <v-chip
              small
              :color="item.super_admin === 1 ? 'primary' : 'grey lighten-1'"
            >
              {{ item.super_admin === 1 ? "Oui" : "Non" }}
            </v-chip>
          </template>
          <template v-slot:item.admin="{ item }">
            <v-chip
              small
              :color="item.admin === 1 ? 'orange' : 'grey lighten-1'"
            >
              {{ item.admin === 1 ? "Oui" : "Non" }}
            </v-chip>
          </template>
          <template v-slot:item.cast="{ item }">
            <v-chip small :color="item.cast === 1 ? 'teal' : 'grey lighten-1'">
              {{ item.cast === 1 ? "Oui" : "Non" }}
            </v-chip>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-btn
              icon
              small
              @click="openEdit(item)"
              title="Modifier les droits"
            >
              <v-icon>mdi-pencil</v-icon>
            </v-btn>
            <v-btn
              v-if="item.id != user.id"
              icon
              small
              color="error"
              :title="$t('misc.Delete')"
              @click="openDelete(item)"
            >
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </template>
        </v-data-table>

        <!-- Dialog modification -->
        <v-dialog v-model="editDialog" max-width="450">
          <v-card v-if="editUser">
            <v-card-title>
              <v-avatar size="36" class="mr-2">
                <img :src="editUser.small_image" v-if="editUser.small_image" />
                <v-icon v-else>mdi-account</v-icon>
              </v-avatar>
              {{ editUser.name }}
            </v-card-title>
            <v-card-subtitle>{{ editUser.steam_id }}</v-card-subtitle>
            <v-card-text>
              <v-switch
                v-model="editUser.admin"
                :true-value="1"
                :false-value="0"
                label="Admin"
                color="orange"
              />
              <v-switch
                v-model="editUser.super_admin"
                :true-value="1"
                :false-value="0"
                label="Super Admin"
                color="primary"
              />
              <v-switch
                v-model="editUser.cast"
                :true-value="1"
                :false-value="0"
                label="Cast / Observer"
                color="teal"
              />
            </v-card-text>
            <v-card-actions>
              <v-spacer />
              <v-btn text @click="editDialog = false">Annuler</v-btn>
              <v-btn color="primary" :loading="editSaving" @click="saveUser">
                <v-icon left>mdi-content-save</v-icon>
                Enregistrer
              </v-btn>
            </v-card-actions>
            <v-alert v-if="editError" type="error" class="ma-2">{{
              editError
            }}</v-alert>
          </v-card>
        </v-dialog>

        <v-dialog v-model="createDialog" max-width="500">
          <v-card>
            <v-card-title>{{ $t("PanelUsers.Create") }}</v-card-title>
            <v-card-text>
              <v-form ref="createForm" @submit.prevent="submitNewUser">
                <v-text-field
                  v-model="newUser.steam_id"
                  :label="$t('PanelUsers.SteamId')"
                  :rules="[(v) => !!v || $t('misc.Required')]"
                />
                <v-text-field
                  v-model="newUser.name"
                  :label="$t('PanelUsers.Name')"
                  :hint="$t('PanelUsers.NameHint')"
                  persistent-hint
                  maxlength="40"
                />
                <v-switch
                  v-model="newUser.admin"
                  :true-value="1"
                  :false-value="0"
                  label="Admin"
                  color="orange"
                  hide-details
                />
                <v-switch
                  v-model="newUser.super_admin"
                  :true-value="1"
                  :false-value="0"
                  label="Super Admin"
                  color="primary"
                  hide-details
                />
                <v-switch
                  v-model="newUser.cast"
                  :true-value="1"
                  :false-value="0"
                  label="Cast / Observer"
                  color="teal"
                />
                <v-text-field
                  v-model="newUser.username"
                  :label="$t('PanelUsers.Username')"
                  :hint="$t('PanelUsers.LoginHint')"
                  persistent-hint
                  autocomplete="off"
                />
                <v-text-field
                  v-model="newUser.password"
                  :label="$t('PanelUsers.Password')"
                  type="password"
                  autocomplete="new-password"
                />
              </v-form>
              <v-alert v-if="createError" type="error" dense>
                {{ createError }}
              </v-alert>
            </v-card-text>
            <v-card-actions>
              <v-spacer />
              <v-btn text @click="createDialog = false">
                {{ $t("misc.Cancel") }}
              </v-btn>
              <v-btn
                color="primary"
                :loading="createSaving"
                @click="submitNewUser"
              >
                {{ $t("misc.Create") }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <v-dialog v-model="deleteDialog" max-width="500">
          <v-card v-if="userToDelete">
            <v-card-title>
              {{ $t("PanelUsers.DeleteTitle", { name: userToDelete.name }) }}
            </v-card-title>
            <v-card-text>
              {{ $t("PanelUsers.DeleteText") }}
              <v-alert v-if="deleteError" type="error" dense class="mt-3">
                {{ deleteError }}
              </v-alert>
            </v-card-text>
            <v-card-actions>
              <v-spacer />
              <v-btn text @click="deleteDialog = false">
                {{ $t("misc.Cancel") }}
              </v-btn>
              <v-btn
                color="error"
                text
                :loading="deleteSaving"
                @click="submitDelete"
              >
                {{ $t("misc.Delete") }}
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>

        <v-alert v-if="successMsg" type="success" class="ma-4">{{
          successMsg
        }}</v-alert>
      </template>
    </v-card>
  </v-container>
</template>

<script>
export default {
  name: "AdminUsers",
  data() {
    return {
      user: { id: null, super_admin: 0 },
      loadingUser: true,
      users: [],
      search: "",
      loading: false,
      headers: [
        { text: "Nom", value: "name" },
        { text: "Steam ID", value: "steam_id" },
        { text: "Super Admin", value: "super_admin", align: "center" },
        { text: "Admin", value: "admin", align: "center" },
        { text: "Cast", value: "cast", align: "center" },
        { text: "Actions", value: "actions", sortable: false, align: "center" },
      ],
      editDialog: false,
      editUser: null,
      editSaving: false,
      editError: "",
      successMsg: "",
      createDialog: false,
      createSaving: false,
      createError: "",
      newUser: {},
      deleteDialog: false,
      deleteSaving: false,
      deleteError: "",
      userToDelete: null,
    };
  },
  computed: {
    isSuperAdmin() {
      return Number(this.user.super_admin) === 1;
    },
  },
  async mounted() {
    this.user = await this.IsLoggedIn();
    this.loadingUser = false;
    if (this.isSuperAdmin) await this.loadUsers();
  },
  methods: {
    async loadUsers(query = "") {
      this.loading = true;
      try {
        const url = query
          ? `${
              process.env?.VUE_APP_G5V_API_URL || "/api"
            }/users?search=${encodeURIComponent(query)}`
          : `${process.env?.VUE_APP_G5V_API_URL || "/api"}/users`;
        const res = await this.axiosCall.get(url);
        this.users = Array.isArray(res.data) ? res.data : res.data.users || [];
      } catch {
        this.users = [];
      } finally {
        this.loading = false;
      }
    },
    async searchUsers() {
      await this.loadUsers(this.search);
    },
    clearSearch() {
      this.search = "";
      this.loadUsers();
    },
    openCreate() {
      this.newUser = {
        steam_id: "",
        name: "",
        admin: 0,
        super_admin: 0,
        cast: 0,
        username: "",
        password: "",
      };
      this.createError = "";
      this.successMsg = "";
      this.createDialog = true;
      this.$nextTick(() => this.$refs.createForm?.resetValidation());
    },
    async submitNewUser() {
      if (!this.$refs.createForm.validate()) return;
      this.createSaving = true;
      const res = await this.CreatePanelUser(this.newUser);
      this.createSaving = false;
      if (res.error) {
        const key = `PanelUsers.${res.code}`;
        this.createError = res.code && this.$te(key) ? this.$t(key) : res.error;
        return;
      }
      this.createDialog = false;
      this.successMsg = this.$t("PanelUsers.Created", {
        name: this.newUser.name || this.newUser.steam_id,
      });
      await this.loadUsers(this.search);
    },
    openDelete(item) {
      this.userToDelete = item;
      this.deleteError = "";
      this.successMsg = "";
      this.deleteDialog = true;
    },
    async submitDelete() {
      this.deleteSaving = true;
      this.deleteError =
        (await this.DeletePanelUser(this.userToDelete.id)) || "";
      this.deleteSaving = false;
      if (this.deleteError) return;
      this.deleteDialog = false;
      this.successMsg = this.$t("PanelUsers.Deleted", {
        name: this.userToDelete.name,
      });
      await this.loadUsers(this.search);
    },
    openEdit(item) {
      this.editUser = {
        ...item,
        admin: Number(item.admin),
        super_admin: Number(item.super_admin),
        cast: Number(item.cast),
      };
      this.editError = "";
      this.editDialog = true;
    },
    async saveUser() {
      this.editSaving = true;
      this.editError = "";
      this.successMsg = "";
      try {
        await this.axiosCall.put(
          `${process.env?.VUE_APP_G5V_API_URL || "/api"}/users`,
          [
            {
              id: this.editUser.id,
              steam_id: this.editUser.steam_id,
              admin: this.editUser.admin,
              super_admin: this.editUser.super_admin,
              cast: this.editUser.cast,
            },
          ],
        );
        // Mise à jour locale
        const idx = this.users.findIndex((u) => u.id === this.editUser.id);
        if (idx !== -1) {
          this.users[idx].admin = this.editUser.admin;
          this.users[idx].super_admin = this.editUser.super_admin;
          this.users[idx].cast = this.editUser.cast;
          this.users = [...this.users];
        }
        this.successMsg = `Droits de ${this.editUser.name} mis à jour.`;
        this.editDialog = false;
      } catch (err) {
        this.editError =
          err.response?.data?.message || "Erreur lors de la sauvegarde.";
      } finally {
        this.editSaving = false;
      }
    },
  },
};
</script>
