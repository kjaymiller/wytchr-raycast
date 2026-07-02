/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Instance URL - Base URL of your Wytchr instance. */
  "baseUrl": string,
  /** API Token - Wytchr API token, sent as a Bearer token (the instance's API_TOKEN). */
  "apiKey": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `latest-videos` command */
  export type LatestVideos = ExtensionPreferences & {}
  /** Preferences accessible in the `add-channel` command */
  export type AddChannel = ExtensionPreferences & {}
  /** Preferences accessible in the `add-active-tab` command */
  export type AddActiveTab = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `latest-videos` command */
  export type LatestVideos = {}
  /** Arguments passed to the `add-channel` command */
  export type AddChannel = {}
  /** Arguments passed to the `add-active-tab` command */
  export type AddActiveTab = {
  /** profile (optional) */
  "profile": string
}
}

