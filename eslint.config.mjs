import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import globals from "globals";

export default defineConfig([
  {
    files: [
      "quiz/**/*.js",
      "worker/src/**/*.js",
      "tests/**/*.mjs",
      "playwright.config.mjs",
      "eslint.config.mjs"
    ],
    extends: [js.configs.recommended]
  },
  {
    files: ["quiz/**/*.js"],
    languageOptions: { sourceType: "script", globals: globals.browser }
  },
  {
    files: ["worker/src/**/*.js"],
    languageOptions: { globals: globals.worker }
  },
  {
    files: ["tests/**/*.mjs", "playwright.config.mjs", "eslint.config.mjs"],
    languageOptions: { globals: globals.nodeBuiltin }
  }
]);
