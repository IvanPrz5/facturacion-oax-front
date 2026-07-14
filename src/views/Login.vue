<template>
  <div>
    <div class="d-flex align-center justify-center" style="height: 100vh">
      <v-sheet width="400" class="mx-auto">
        <v-img aspect-ratio="4/3" cover src="@/assets/logo.png"></v-img>
        <v-alert v-if="alerta" closable color="red" icon="mdi-alert-octagon" title="Verifica tu usuario"
          text="Usuario o contraseña incorrecta"></v-alert>
        <v-form @submit.prevent>
          <v-text-field v-model="loginDto.usuario" label="USUARIO"></v-text-field>

          <v-text-field v-model="loginDto.contraseña" label="CONTRASEÑA"
            :append-inner-icon="visible ? 'mdi-eye-off' : 'mdi-eye'" :type="visible ? 'text' : 'password'"
            density="compact" @click:append-inner="visible = !visible"></v-text-field>
          <v-btn type="submit" color="primary" block class="mt-2" @click="login">Ingresar al sistema de Timbrado</v-btn>
        </v-form>
      </v-sheet>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import { loginStore } from "@/store/app";

const storeLogin = loginStore();
const router = useRouter();
const visible = ref(false);
const loginDto = ref({ usuario: "", contraseña: "04x202E" });

const alerta = ref(false);

function login() {
  axios
    .post(storeLogin.link + "login", loginDto.value)
    .then((response: any) => {
      if (response.data) {
        storeLogin.usuario = loginDto.value.usuario;
        router.push("/inicio");
      } else {
        alerta.value = true;
        storeLogin.usuario = "";
        console.log("usuario y contraseña incprrecta");
      }
    })
    .catch((e: any) => {
      console.log("Fatal " + e);
    });
}
</script>
