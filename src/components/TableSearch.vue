<template>
  <v-text-field
    :value="value"
    append-icon="mdi-magnify"
    :label="$t('misc.Search')"
    single-line
    hide-details
    clearable
    class="table-search"
    @input="$emit('input', $event || '')"
  />
</template>

<script>
// Search field of the lists: v-model="search", then :search="search" on the v-data-table, or
// filterBySearch() for the lists paged by hand.
export default {
  name: "TableSearch",
  props: {
    value: String,
  },
};
</script>

<style scoped>
.table-search {
  max-width: 300px;
}
</style>
