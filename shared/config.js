// Shared settings for both portals. Edit here, push, and every tool picks it up.
export const CONFIG = {
  // Where "Report a problem" sends staff. Leave blank to show copy-to-clipboard only.
  reportEmail: "",

  // Google sign-in for Drive. Paste the OAuth client ID once the Google Cloud
  // project exists (it is not a secret). Tools that save to Drive stay disabled until set.
  googleClientId: "",

  // Shared Drive ID that holds "Finance Tools". Set once the Shared Drive is created.
  sharedDriveId: "",
  rootFolderName: "Finance Tools",
};
