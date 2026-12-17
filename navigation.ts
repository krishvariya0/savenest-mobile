export type Page = "Library" | "Collections" | "Search" | "Settings";
export type Screen = Page | "Add";
export function backAction(state: {
  busy: boolean;
  settings: boolean;
  deleting: boolean;
  editing: boolean;
  active: boolean;
  owner: boolean;
  signup: boolean;
  fresh: boolean;
  page: Page;
  query: string;
  section: string;
}) {
  if (state.busy) return "wait";
  if (state.settings)
    return state.deleting ? "cancel-delete" : "close-settings";
  if (!state.owner) return state.signup ? "sign-in" : "exit";
  if (!state.active) return state.fresh ? "existing-key" : "exit";
  if (state.editing) return "cancel-edit";
  if (state.query) return "clear-search";
  if (state.section) return "clear-section";
  return state.page === "Library" ? "lock" : "home";
}
