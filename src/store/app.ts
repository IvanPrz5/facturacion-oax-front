// Utilities
import { defineStore } from 'pinia'

export const loginStore = defineStore("variablesGlobales", () => {
  // Local
  const link = "http://localhost:8082/api/v1/"

  const usuario = "";

  return {
    link,
    usuario,
  };
});
