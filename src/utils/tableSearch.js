/**
 * Items of a list whose given fields contain the search text (case-insensitive), for the lists that page their items by
 * hand and so cannot use the search of v-data-table.
 */
export function filterBySearch(items, search, keys) {
  const wanted = (search || "").trim().toLowerCase();
  if (!wanted) return items;
  return items.filter((item) =>
    keys.some((key) =>
      String(item[key] ?? "")
        .toLowerCase()
        .includes(wanted),
    ),
  );
}
