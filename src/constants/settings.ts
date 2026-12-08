/**
 * URL search param keys and defaults for user-configurable app settings.
 * Every setting lives entirely in the URL so the current configuration is
 * always shareable and bookmarkable.
 */
export const SettingsParams = {
  mainCharName: 'mainCharName',
  mainCharSurname: 'mainCharSurname',
  showSpoilers: 'showSpoilers',
} as const;

export type SettingsParam = (typeof SettingsParams)[keyof typeof SettingsParams];

/** Default protagonist name shown when the `mainCharName` URL param is unset. */
export const DEFAULT_MAIN_CHAR_NAME = 'Protagonist';

/** Default protagonist surname shown when the `mainCharSurname` URL param is unset. */
export const DEFAULT_MAIN_CHAR_SURNAME = '';

/**
 * Values written into the `mainCharName` / `mainCharSurname` URL params on
 * load when they are missing, so dialogue reads as a hint to open Settings.
 */
export const DEFAULT_MAIN_CHAR_NAME_PARAM = 'change-name-in-settings';
export const DEFAULT_MAIN_CHAR_SURNAME_PARAM = 'change-surname-in-settings';

/** Default value for the `showSpoilers` URL param when unset. */
export const DEFAULT_SHOW_SPOILERS = false;
