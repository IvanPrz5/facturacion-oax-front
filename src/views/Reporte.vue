<template>
  <v-container class="container mt-5">
    <v-card max-width="1200" class="form-container">
      <v-row no-gutters>
        <v-col>
          <v-card-title class="bg-deep-purple">
            <v-btn class="bg-orange" @click="regresar">
              <v-icon size="x-large"> mdi-arrow-left </v-icon>
            </v-btn>
            Obtener Reporte de Timbrados
          </v-card-title>
        </v-col>
      </v-row>
      <v-row no-gutters>
        <v-col cols="12" xl="6" lg="6" md="6" sm="6" xs="6" class="d-flex pt-5">
          <div class="icon-container">
            <v-icon class="size-icon" color="deep-purple">
              mdi-calendar-month-outline
            </v-icon>
          </div>
          <div class="pl-5">
            <div class="text-subtitle-1 text-medium-emphasis">Ingresa Fecha de Inicio</div>
            <VueDatepicker v-model="fechaInicio" auto-apply :enable-time-picker="false" :format="formatDate"
              :start-time="startTime" locale="es-MX" :state="state" :teleport="true" hide-input-icon />
          </div>
        </v-col>
        <v-divider vertical></v-divider>
        <v-col cols="12" xl="6" lg="6" md="6" sm="6" xs="12" class="d-flex pt-5">
          <div class="icon-container">
            <v-icon class="size-icon" color="deep-purple">
              mdi-calendar-month-outline
            </v-icon>
          </div>
          <div class="pl-5">
            <div class="text-subtitle-1 text-medium-emphasis">Ingrese Fecha de Fin</div>
            <VueDatepicker v-model="fechaFin" auto-apply :enable-time-picker="false" :min-date="fechaInicio"
              :format="formatDate" :start-time="endTime" locale="es-MX" :state="state" :teleport="true" hide-input-icon />
          </div>
        </v-col>
      </v-row>
      <v-row>
        <v-col>
          <v-divider></v-divider>
          <v-col class="btn-control">
            <v-btn class="bg-deep-purple" @click="getReportes()">Buscar Timbrados</v-btn>
          </v-col>
        </v-col>
      </v-row>
    </v-card>
    <v-card class="mt-5" v-if="desserts.length > 0" max-width="1200">
      <v-data-table :headers="headers" :items="desserts">
        <template v-slot:top>
          <v-toolbar flat>
            <v-toolbar-title>INFORMACIÓN DE TIMBRADOS</v-toolbar-title>
            <v-spacer></v-spacer>
            <v-divider class="mx-4" inset vertical></v-divider>
            <v-btn class="bg-success" @click="descargarReporte">
              <v-icon size="x-large"> mdi-file-excel </v-icon>
            </v-btn>
          </v-toolbar>
        </template>
      </v-data-table>
    </v-card>
    <v-card v-else class="mt-5" max-width="1200">
      <v-card-title>
        No existen registros en el rango de fechas.
      </v-card-title>
    </v-card>
  </v-container>
  <v-snackbar v-model="snack" :timeout="3500" :color="snackColor">
    {{ msg }}
  </v-snackbar>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { useRouter } from "vue-router";
import { VDataTable } from "vuetify/labs/VDataTable";
import { loginStore } from "@/store/app";
import VueDatepicker from "@vuepic/vue-datepicker";
import "@vuepic/vue-datepicker/dist/main.css";
import * as XLSX from 'xlsx/xlsx.mjs';

const storeLogin = loginStore();
const router = useRouter();

const headers = ref([
  { title: "FOLIO", key: "folio" },
  { title: "NOMBRE", key: "nombre" },
  { title: "RFC", key: "rfc" },
  { title: "CUENTA", key: "cuenta" },
  { title: "USUARIO TIMBRO", key: "usuarioTimbro" },
  { title: "FECHA TIMBRE", key: "fechaTimbrado" },
  { title: "UUID", key: "uuid" },
  { title: "CAJA", key: "caja" },
]);

let desserts: any = ref([]);
let fechaInicio: any = ref();
let fechaFin: any = ref();
const startTime = ref({ hours: 0, minutes: 0 });
const endTime = ref({ hours: 23, minutes: 59 });
const state: any = ref(false);
const fechasValidas: any = ref(false);

const snack: any = ref(false);
let snackColor = "";
let msg: String = "";

onMounted(() => {
  if (storeLogin.usuario.length == 0) {
    router.push("/");
  } else {
    // getReportes();
  }
});

function getReportes() {
  if (fechaInicio.value != undefined && fechaFin.value != undefined) {
    state.value = true
  } else {
    state.value = false
  }
  let inicioAux = convert(fechaInicio.value);
  let finAux = convert(fechaFin.value);
  if (inicioAux <= finAux) {
    fechasValidas.value = true;
  } else {
    fechasValidas.value = false;
  }
  if (state.value && fechasValidas.value) {
    axios
      .get(storeLogin.link + "Formatos/byFechas/" + inicioAux + "/" + finAux)
      .then((response) => {
        desserts.value = response.data;
      })
      .catch((e) => {
        console.log("Fatal " + e);
      });
  } else {
    mostrarSnack("error", "Las fechas son incorrectas")
  }
}

function descargarReporte() {
  let inicio = formatDate(fechaInicio.value);
  let fin = formatDate(fechaFin.value);
  try {
    const worksheet = XLSX.utils.json_to_sheet(desserts.value);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Timbrados");
    XLSX.writeFile(workbook, "Report" + inicio.substr(0, 10).replaceAll("/", "-") + "/" +
      fin.substr(0, 10).replaceAll("/", "-") + ".xlsx", { compression: true });
  } catch (error) {
    console.log(error)
  }
}

function regresar() {
  router.push({ path: "/inicio" })
}

function formatDate(date: any) {
  let aux = date.toLocaleString('en-GB').replace(' ', ' ');
  let fecha = aux.substring(0, aux.length - 3)
  return fecha;
}

function convert(date: Date) {
  return date.toLocaleString('sv', { timeZone: 'America/Mexico_City' }).replace(' ', 'T');
}

function mostrarSnack(color: any, msgSnack: any) {
  snackColor = color;
  msg = msgSnack;
  snack.value = true;
}

</script>

<style scoped>
.container {
  width: 100%;
}

.icon-container {
  height: 100%;
  width: 20%;
  display: flex;
  justify-content: end;
  align-items: center;
}

.size-icon {
  font-size: 60px;
}

.btn-control {
  display: flex;
  justify-content: end;
}

@media(max-width: 600px) {
  .form-container {
    display: flex;
    flex-direction: column;
    /* height: 300px; */
  }
}
</style>