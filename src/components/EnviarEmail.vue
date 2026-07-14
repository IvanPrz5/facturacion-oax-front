<template>
  <v-card>
    <v-card-title class="bg-deep-purple">
      <span class="text-h5">Enviar Email</span>
    </v-card-title>
    <v-card-text>
      <v-container>
        <v-form ref="formMail" fast-fail @submit.prevent>
          <v-row no-gutters>
            <v-col cols="12">
              <v-text-field label="Para:" density="compact" v-model="correoReceptor" required
                :rules="[rules.emailRules]"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field label="Asunto:" density="compact" v-model="asunto" readonly></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-textarea label="Descripción" counter no-resize density="compact" v-model="mensaje" readonly></v-textarea>
            </v-col>
            <v-col cols="12">
              <div class="d-flex justify-center" style="gap: 15px;">
                <img src="/src/assets/xml.png" width="40">
                <img src="/src/assets/pdf.png" width="40">
                <img src="/src/assets/qr.png" width="40">
              </div>
            </v-col>
          </v-row>
        </v-form>
      </v-container>
    </v-card-text>
    <v-card-actions>
      <v-spacer></v-spacer>
      <v-btn class="bg-error" @click="cerrarMail">
        Cerrar
      </v-btn>
      <v-btn class="bg-blue-darken-1" @click="crearPdf">
        Enviar
      </v-btn>
    </v-card-actions>
  </v-card>
  <v-dialog v-model="dialog" width="500" persistent>
    <v-card color="deep-purple">
      <v-card-text>
        Enviando email. Por favor espere.
        <v-progress-linear indeterminate color="white" class="mb-0"></v-progress-linear>
      </v-card-text>
    </v-card>
  </v-dialog>
  <v-snackbar v-model="snack" :timeout="timeMensaje" :color="snackColor">
    {{ msg }}
  </v-snackbar>
</template>

<script lang="ts" setup>
import { loginStore } from "@/store/app";
import axios from "axios";
import { ref } from "vue";
import { Rules } from "@/Clases/Rules";

const storeLogin = loginStore();
const rules = new Rules();
const emit = defineEmits(['cerrarMail', 'mostrarSnackEmit']);
const props = defineProps(["folioProp"]);
const formMail = ref(null) as any;

let correoReceptor: any = ref();
let asunto: any = ref("Archivos del folio " + props.folioProp);
let mensaje: any = ref("Adjunto pdf, xml y cvv del folio " + props.folioProp);
let dialog: any = ref(false);

const snack: any = ref(false);
let snackColor = "";
let msg: String = "";
let timeMensaje: any = ref();

async function enviarEmail(folio: any) {
  const obj = objetoEnviar();
  await axios
    .post(storeLogin.link + "Email/conArchivo/" + folio, obj)
    .then((response) => {
      if (response.data == 0) {
        dialog.value = false;
        emit("mostrarSnackEmit", "success", "El email se envio sin errores", 3000);
        emit("cerrarMail");
      } else {
        dialog.value = false;
        console.log(response.data);
        emit("mostrarSnackEmit", "error", "El email del destino no existe", 5000);
      }
    })
    .catch((e) => {
      console.log("Fatal " + e)
    })
}

async function crearPdf() {
  const { valid } = await formMail.value.validate();
  if(valid){
    dialog.value = true;
    await axios
      .get(storeLogin.link + "Email/crearPdf/" + props.folioProp)
      .then((response) => {
        if (response.data == 0) {
          setTimeout(function () {
            enviarEmail(props.folioProp);
          }, 3000)
        }
      })
      .catch((e) => {
        console.log("Fatal " + e)
      })
    }else{
      console.log("no valido")
    }
}

function cerrarMail() {
  emit("cerrarMail");
}

function objetoEnviar() {
  const data = {
    to: correoReceptor.value,
    subject: asunto.value,
    body: mensaje.value,
  }
  return data;
}

function mostrarSnack(color: any, msgSnack: any, time: any) {
  snackColor = color;
  msg = msgSnack;
  time = timeMensaje;
  snack.value = true;
}

</script>
