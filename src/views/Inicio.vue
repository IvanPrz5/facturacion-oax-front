<template>
  <v-card class="pa-4" flat height="100px">
    <v-progress-linear color="green" indeterminate v-if="cargado"></v-progress-linear>
    <v-toolbar dense floating color="deep-purple">
      <v-text-field hide-details="auto" clearable prepend-icon="mdi-magnify" :label="labelRecibo"
        @keyup.enter="buscarFolio" v-model="folioUsuarioDto.folio"></v-text-field>

        <v-switch label="Factura de convenio"  @change="cambioFactura"   color="green" class="mt-6 ml-5" v-model="tipoFactura"></v-switch>

      <v-dialog transition="dialog-bottom-transition" width="auto">
        <template v-slot:activator="{ props }">
          <v-btn v-bind="props" icon><v-icon>mdi-folder-key-network</v-icon></v-btn>
        </template>
        <template v-slot:default="{ isActive }">
          <v-card>
            <v-toolbar color="primary" title="----- Ingrese su Clave privada par poder Timbrar-------"></v-toolbar>
            <v-text-field hide-details="auto" prepend-icon="mdi-account-key" label="Ingrese su Clave privada"
              v-model="usuarioClaveDto.clavePrivada">
            </v-text-field>
            <!-- @vue-ignore -->
            <v-btn color="green" @click="isActive.value = guardarLLave()">guardar</v-btn>
            <v-card-actions class="justify-end">
              <v-btn variant="text" @click="isActive.value = false">Close</v-btn>
            </v-card-actions>
          </v-card>
        </template>
      </v-dialog>
      <v-btn v-if="storeLogin.usuario === 'ReportAdmin'" icon @click="reporteView">
        <v-icon>mdi-chart-tree</v-icon>
      </v-btn>
      <v-btn icon @click="salir">
        <v-icon>mdi-account-arrow-right</v-icon>
      </v-btn>
    </v-toolbar>
  </v-card>
  <v-alert v-if="mesajeLLave" closable color="red" icon="mdi-alert-octagon" title="Verifica tu clave Privada o el recibo "
    text="Caduco el tiempo de la llave Privada ingrese de nuevo o Folio no existe"></v-alert>
  <v-alert v-if="actulizarLlave" closable color="green" title="Clave privada Actulizada "
    text="se actulizo la llave correctamente"></v-alert>
  <div v-if="!cargado">
    <v-card class="ml-10 mr-10 elevation-12" v-if="mostar">
      <div class="ma-3">
        <v-card-title class="text-center">DATOS DE FACTURACION</v-card-title>
        <!-- @vue-ignore -->
        <v-text-field hide-details="auto" class="mb-3" prepend-icon="mdi-account-group" label="Contribuyente"
          v-model="datosfacturacion.nombre">
        </v-text-field>
        <!-- @vue-ignore -->
        <v-text-field hide-details="auto" class="mb-3" prepend-icon="mdi-sim" label="Contribuyente RFC"
          v-model="datosfacturacion.rfc"
          :rules="[rules.minimoDeCaracteres(datosfacturacion.rfc, 11), rules.maximoDeCaracteres(datosfacturacion.rfc, 13)]">
        </v-text-field>
        <!-- @vue-ignore -->
        <v-text-field hide-details="auto" class="mb-3" prepend-icon="mdi-account-settings-outline"
          label="Contribuyente Codigo Postal" v-model="datosfacturacion.codigoPostal">
        </v-text-field>
        <v-autocomplete prepend-icon="mdi-account-hard-hat" label="Selecione el regimen" :items="regimen"
          v-model="datosfacturacion.regimenFiscal" item-title="descripcion" item-value="id"></v-autocomplete>
        <v-autocomplete prepend-icon="mdi-cash" label="Selecione forma De Pago" :items="tipoPago"
          v-model="datosfacturacion.tipoPago" item-title="descripcion" item-value="id"></v-autocomplete>
        <v-autocomplete prepend-icon="mdi-account-question" label="Uso de Cfdi" :items="usoCfdi"
          v-model="datosfacturacion.usoCfdi" item-title="id" item-value="descripcion"></v-autocomplete>
        <v-row v-if="txtFolio && !folioTimbrado && storeLogin.usuario != 'Consultas'">
          <v-progress-linear color="green" indeterminate v-if="cargarFolio"></v-progress-linear>
          <v-col cols="12" class="d-flex">
            <v-text-field hide-details="auto" class="mb-3" prepend-icon="mdi-numeric" label="Folio"
              @keyup.enter="buscarFolioDos" v-model="segundoFolioUsuarioDto.folio"
              :rules="[rules.requerido]"></v-text-field>
            <v-btn color="indigo" icon="mdi-plus" @click="buscarFolioDos"></v-btn>
          </v-col>
          <v-col>
            <v-autocomplete label="Folio agregados" prepend-icon="mdi-format-list-numbered" v-model="folioArray" multiple
              chips readonly></v-autocomplete>
          </v-col>
        </v-row>
        <v-btn color="deep-purple" @click="agregarFolio"
          v-if="visible && !folioTimbrado && storeLogin.usuario != 'Consultas'">
          <!-- <v-icon size="x-large"> -->
          Agregar Folio
          <!-- </v-icon> -->
        </v-btn>
        <v-btn color="deep-purple" @click="cancelarFolio"
          v-if="!visible && !folioTimbrado && storeLogin.usuario != 'Consultas'">
          <!-- <v-icon size="x-large"> -->
          Cancelar
          <!-- </v-icon> -->
        </v-btn>
      </div>

      <div>

        <Pagos   :convenio="datosfacturacion.folio" class="ma-15 elevation-12 "  ></Pagos>

      </div>


      <div>
        <v-container>
          <v-row>
            <v-col>
              <p color="red">Totales calculado</p>
              <p>SubTotal : {{ subtotal.toFixed(2) }}</p>
              <p>Descuento : {{ descuento.toFixed(2) }}</p>
              <p>Total : {{ total.toFixed(2) }}</p>
            </v-col>
            <!-- <v-col>
              <p class="text-center" color="red">Totales</p>
              <p> SubTotal : {{ datosfacturacion.subTotal }}</p>
              <p>Descuento : {{ datosfacturacion.descuento }}</p>
              <p>Total : {{ datosfacturacion.total }}</p>
            </v-col> -->
          </v-row>
          <v-row>
            <v-container>
              <v-row>
                <v-col cols="10" justify="space-between">
                  <div v-if="folioTimbrado">
                    <v-btn @click="descargarPdf" color="green">PDF</v-btn>
                    <v-btn @click="descargarXml" color="orange">XML</v-btn>
                    <v-btn @click="descargarCvv" color="blue">QR</v-btn>
                    <v-btn v-if="storeLogin.usuario != 'Consultas'" @click="cancelar" color="red">CANCELAR</v-btn>
                    <v-btn @click="enviarEmail" color="indigo">Enviar Mail</v-btn>
                  </div>
                </v-col>
                <v-col cols="2">
                  <v-btn color="green" v-if="!folioTimbrado && storeLogin.usuario != 'Consultas'"
                    @click="timbrar">TIMBRAR</v-btn>
                </v-col>
              </v-row>
            </v-container>
            <v-col>
            </v-col>
          </v-row>
        </v-container>
      </div>
    </v-card>
    <v-card class="ma-10 elevation-12" v-if="mostar">
      <VDataTable :headers="encabezado" :items="datosFactura" item-value="name" class="elevation-1 pa-10"
        :footer-props="{ 'items-per-page-options': [40, 50, 100, 200, -1] }"></VDataTable>
    </v-card>
  </div>
  <v-snackbar v-model="snack" :timeout="timeMensaje" :color="snackColor">
    {{ msg }}
  </v-snackbar>
  <v-dialog v-model="dialog" persistent>
    <v-card color="deep-purple">
      <v-card-text>
        Por favor espere.
        <v-progress-linear indeterminate color="white" class="mb-0"></v-progress-linear>
      </v-card-text>
    </v-card>
  </v-dialog>
  <v-dialog v-model="dialog2" width="450">
    <EnviarEmail :folioProp="folioProp" @cerrarMail="cerraMail" @mostrar-snack-emit="mostrarSnack"></EnviarEmail>
  </v-dialog>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import { ComplementoDto } from "@/Clases/ComplementoDto";
import { Rules } from "@/Clases/Rules";
import { useRouter } from "vue-router";
import { VDataTable } from "vuetify/labs/VDataTable";
import { loginStore } from "@/store/app";

import EnviarEmail from "@/components/EnviarEmail.vue";

const storeLogin = loginStore();

const snack: any = ref(false);
let snackColor = "";
let msg: String = "";
let timeMensaje: any = ref();

let labelRecibo = ref("Ingrese el Folio del Recibo");
let tipoFactura = ref(false);

const usuarioClaveDto = ref({ usuario: storeLogin.usuario, clavePrivada: "" });
const folioUsuarioDto = ref({
  usuario: storeLogin.usuario,
  folio: "2300242707",
});
let segundoFolioUsuarioDto = ref({
  usuario: storeLogin.usuario,
  folio: "",
});
let rules: Rules = new Rules();
const router = useRouter();
const actulizarLlave = ref(false);
let dialog: any = ref(false);
let dialog2: any = ref(false);
let folioProp: any = ref();
let txtFolio = ref(false);
let totalDos: any = ref(false);
let folioArray: any = ref([]);
let visible: any = ref(true);

const datosfacturacion = ref(new ComplementoDto());

const subtotal = ref(0.0);
const descuento = ref(0.0);
const total = ref(0.0);

const encabezado = ref([
  { title: "Año", key: "año" },
  { title: "Periodos", key: "periodo" },
  { title: "Concepto", key: "concepto" },
  { title: "SubTotal", key: "subtotal" },
  { title: "Descuento", key: "descuento" },
  { title: "Total", key: "total" },
]);

const isTimbrado: any = ref([]);

const datosFactura: any = ref([]);
const datosFacturaCompleto: any = ref([]);
const mesajeLLave = ref(false);
const cargado = ref(false);
const cargarFolio = ref(false);
const mostar = ref(false);
const folioTimbrado = ref(false);
const tipoPago = [
  {
    "id": "01",
    "descripcion": "EFECTIVO"
  },
  {
    "id": "02",
    "descripcion": "CHEQUE NOMINATIVO"
  },
  {
    "id": "03",
    "descripcion": "TRANSFERENCIA ELECTRONICA DE FONDOS"
  },
  {
    "id": "04",
    "descripcion": "TARJETA DE CREDITO"
  },
  {
    "id": "28",
    "descripcion": "TARJETA DE DEBITO"
  },
  {
    "id": "99",
    "descripcion": "POR DEFINIR"
  }

];

const usoCfdi = [{
  "id": "Adquisición de mercancias",
  "descripcion": "G01"
},
{
  "id": "Devoluciones, descuentos o bonificaciones",
  "descripcion": "G02"
},
{
  "id": "Gastos en general",
  "descripcion": "G03"
},
{
  "id": "Construcciones",
  "descripcion": "I01"
},
{
  "id": "Mobilario y equipo de oficina por inversiones",
  "descripcion": "I02"
},
{
  "id": "Equipo de transporte",
  "descripcion": "I03"
},
{
  "id": "Equipo de computo y accesorios",
  "descripcion": "I04"
},
{
  "id": "Dados, troqueles, moldes, matrices y herramental",
  "descripcion": "I05"
},
{
  "id": "Comunicaciones telefónicas",
  "descripcion": "I06"
},
{
  "id": "Comunicaciones satelitales",
  "descripcion": "I07"
},
{
  "id": "Otra maquinaria y equipo",
  "descripcion": "I08"
},
{
  "id": "Honorarios médicos, dentales y gastos hospitalarios.",
  "descripcion": "D01"
},
{
  "id": "Gastos médicos por incapacidad o discapacidad",
  "descripcion": "D02"
},
{
  "id": "Gastos funerales.",
  "descripcion": "D03"
},
{
  "id": "Donativos.",
  "descripcion": "D04"
},
{
  "id": "Intereses reales efectivamente pagados por créditos hipotecarios (casa habitación).",
  "descripcion": "D05"
},
{
  "id": "Aportaciones voluntarias al SAR.",
  "descripcion": "D06"
},
{
  "id": "Primas por seguros de gastos médicos.",
  "descripcion": "D07"
},
{
  "id": "Gastos de transportación escolar obligatoria.",
  "descripcion": "D08"
},
{
  "id": "Depósitos en cuentas para el ahorro, primas que tengan como base planes de pensiones.",
  "descripcion": "D09"
},
{
  "id": "Pagos por servicios educativos (colegiaturas)",
  "descripcion": "D10"
},
{
  "id": "Pagos",
  "descripcion": "CP01"
},
{
  "id": "Sin efectos fiscales",
  "descripcion": "S01"
},
{
  "id": "Nómina",
  "descripcion": "CN01"
}];


const regimen = [
  {
    id: "601",

    descripcion: "General de Ley Personas Morales",
  },
  {
    id: "603",

    descripcion: "Personas Morales con Fines no Lucrativos",
  },
  {
    id: "605",

    descripcion: "Sueldos y Salarios e Ingresos Asimilados a Salarios",
  },
  {
    id: "606",

    descripcion: "Arrendamiento",
  },
  {
    id: "607",

    descripcion: "Régimen de Enajenación o Adquisición de Bienes",
  },
  {
    id: "608",

    descripcion: "Demás ingresos",
  },
  {
    id: "610",

    descripcion:
      "Residentes en el Extranjero sin Establecimiento Permanente en México",
  },
  {
    id: "611",

    descripcion: "Ingresos por Dividendos (socios y accionistas)",
  },
  {
    id: "612",

    descripcion:
      "Personas Físicas con Actividades Empresariales y Profesionales",
  },
  {
    id: "614",

    descripcion: "Ingresos por intereses",
  },
  {
    id: "615",

    descripcion: "Régimen de los ingresos por obtención de premios",
  },
  {
    id: "616",

    descripcion: "Sin obligaciones fiscales",
  },
  {
    id: "620",

    descripcion:
      "Sociedades Cooperativas de Producción que optan por diferir sus ingresos",
  },
  {
    id: "621",

    descripcion: "Incorporación Fiscal",
  },
  {
    id: "622",

    descripcion: "Actividades Agrícolas, Ganaderas, Silvícolas y Pesqueras",
  },
  {
    id: "623",

    descripcion: "Opcional para Grupos de Sociedades",
  },
  {
    id: "624",

    descripcion: "Coordinados",
  },
  {
    id: "625",

    descripcion:
      "Régimen de las Actividades Empresariales con ingresos a través de Plataformas Tecnológicas",
  },
  {
    id: "626",

    descripcion: "Régimen Simplificado de Confianza",
  },
];

onMounted(() => {
  if (storeLogin.usuario.length == 0) {
    router.push("/");
  }
});
function cambioFactura(){
console.log(tipoFactura)
  if(tipoFactura.value){
      labelRecibo.value = "Ingrese el Numero de Convenio"

    }else{
      labelRecibo.value = "Ingrese el Folio del Recibo"
    }

}
// http://localhost:8082
function guardarLLave() {
  actulizarLlave.value = false;
  axios
    .post(storeLogin.link + "usuarioClave", usuarioClaveDto.value)
    .then((response: any) => {
      if (response.data) {
        actulizarLlave.value = true;
        // return false;
      } else {
        // return false;
        console.log("no se actualizo");
      }
    })
    .catch((e: any) => {
      // return false;
      console.log("Fatal " + e);
    });
}

function buscarFolio() {
  buscarFolioTimbrado();
  txtFolio.value = false;
  subtotal.value = 0;
  descuento.value = 0;
  total.value = 0;

  cargado.value = true;
  mesajeLLave.value = false;
  axios
    .post(storeLogin.link + "facturacion", folioUsuarioDto.value)
    .then((response: any) => {
      if ("response->" + response.data === "") {
        mesajeLLave.value = true;
      } else {
        mesajeLLave.value = false;
        datosFacturaCompleto.value = response.data;
        datosFactura.value = response.data.datosFactura
        datosfacturacion.value = response.data.datosFacturacion;
        mostar.value = true;
        //@ts-ignore
        if (datosfacturacion.value.rfc == "") {
          //@ts-ignore
          datosfacturacion.value.rfc = "XAXX010101000";
          datosfacturacion.value.usoCfdi = "S01";
          datosfacturacion.value.regimenFiscal = "616";
        }
        datosfacturacion.value.folio = folioUsuarioDto.value.folio;
        datosfacturacion.value.usuario = folioUsuarioDto.value.usuario;
        
        datosfacturacion.value.tipoComprobante = "I";
        if(tipoFactura){ // es verdadero  es convenio 

          datosfacturacion.value.metodoPago = "PPD";
          datosfacturacion.value.tipoPago ="99";
          datosfacturacion.value.convenio = folioUsuarioDto.value.folio;
        }else{

          datosfacturacion.value.metodoPago = "PUE";
          datosfacturacion.value.convenio = "";
        }
        

        calcularTotales();
        buscarTipoPago()
      }
      cargado.value = false;
    })
    .catch((e: any) => {
      mostar.value = false;
      cargado.value = false;
      mesajeLLave.value = true;
    });
}

function buscarFolioDos() {
  if (segundoFolioUsuarioDto.value.folio) {
    subtotal.value = 0;
    descuento.value = 0;
    total.value = 0;
    cargarFolio.value = true
    axios
      .post(storeLogin.link + "facturacion", segundoFolioUsuarioDto.value)
      .then((response) => {
        for (let i = 0; i < response.data.datosFactura.length; i++) {
          datosFactura.value.push(response.data.datosFactura[i])
        }
        console.log(datosFactura.value)
        cargarFolio.value = false;
        totalDos.value = true;
        folioArray.value.push(segundoFolioUsuarioDto.value.folio);
        datosfacturacion.value.folios = folioArray.value;
        calcularTotales();
      })
      .catch((e) => {
        console.log("Fatal " + e)
      });
  } else {
    console.log("Error")
  }
}

function calcularTotales() {
  for (let index = 0; index < datosFactura.value.length; index++) {
    subtotal.value = subtotal.value + datosFactura.value[index].subtotal;
    descuento.value = descuento.value + datosFactura.value[index].descuento;
    total.value = subtotal.value + descuento.value;
  }

  datosfacturacion.value.subTotal = subtotal.value.toFixed(2);
  datosfacturacion.value.descuento = descuento.value.toFixed(2);
  datosfacturacion.value.total = total.value.toFixed(2);
}

function buscarTipoPago() {
  let noEncontrado = true;
  for (let i = 0; i < tipoPago.length; i++) {
    if (tipoPago[i].descripcion == datosfacturacion.value.tipoPago) {
      datosfacturacion.value.tipoPago = tipoPago[i].id + "";
      noEncontrado = false;
    }
  }
  if (noEncontrado) {
    datosfacturacion.value.tipoPago = "";
  }
}

function buscarFolioTimbrado(): boolean {
  folioArray.value = [];
  segundoFolioUsuarioDto.value.folio = "";
  dialog.value = false;
  actulizarLlave.value = false;
  axios
    .get(storeLogin.link + "Formatos/isTimbrado/" + folioUsuarioDto.value.folio)
    .then((response: any) => {
      console.log(response.data)
      folioTimbrado.value = response.data
      isTimbrado.value = response.data;
      folioTimbrado.value = isTimbrado.value.status;
      // folioArray.value.push(folioUsuarioDto.value.folio);
    })
    .catch((e: any) => {
      // return false;
      console.log("Buscar folio  " + e);
    });
  return false;
}

async function descargarPdf() {
  await axios({
    url: storeLogin.link + "Formatos/formarJasper/" + folioUsuarioDto.value.folio,
    method: "GET",
    responseType: "blob",
  })
    .then((response: any) => {
      let url = window.URL.createObjectURL(new Blob([response.data]));
      let link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", folioUsuarioDto.value.folio + ".pdf");
      document.body.appendChild(link);
      link.click();
    })
    .catch((e: any) => {
      console.log("Buscar folio  " + e);
    });
}

async function descargarXml() {
  await axios({
    url: storeLogin.link + "Formatos/descargarXml/" + folioUsuarioDto.value.folio,
    method: "GET",
    responseType: "blob",
  })
    .then((response: any) => {
      let url = window.URL.createObjectURL(new Blob([response.data]));
      let link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", folioUsuarioDto.value.folio + ".xml");
      document.body.appendChild(link);
      link.click();
    })
    .catch((e: any) => {
      console.log("Buscar folio  " + e);
    });
}

async function descargarCvv() {
  await axios({
    url: storeLogin.link + "Formatos/descargarCvv/" + folioUsuarioDto.value.folio,
    method: "GET",
    responseType: "blob",
  })
    .then((response: any) => {
      let url = window.URL.createObjectURL(new Blob([response.data]));
      let link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", folioUsuarioDto.value.folio + ".png");
      document.body.appendChild(link);
      link.click();
    })
    .catch((e: any) => {
      console.log("Buscar folio  " + e);
    });
}

function timbrar() {

  if(tipoFactura){ // es verdadero  es convenio 

      datosfacturacion.value.metodoPago = "PPD";
      datosfacturacion.value.tipoPago ="99";
      }else{

      datosfacturacion.value.metodoPago = "PUE";
     
  }


  console.log(datosfacturacion.value);
  // console.log(folioArray.value)
  
  dialog.value = true;
  axios
    .post(storeLogin.link + "Formatos/timbrar", datosfacturacion.value)
    .then((response: any) => {
      if (response.data.status == 0) {
        mostrarSnack("success", response.data.mensaje, 3000);
        buscarFolioTimbrado();
      } else {
        mostrarSnack("error", response.data.mensaje, 5000);
        buscarFolioTimbrado();
      }
    })
    .catch((e: any) => {
      // return false;
      console.log("Buscar folio  " + e);
    });
}

function cancelar() {
  axios
    .get(storeLogin.link + "Formatos/cancelarTimbrado/" + folioUsuarioDto.value.folio)
    .then((response: any) => {
      if (response.data.status == 4) {
        dialog.value = true;
        mostrarSnack("success", response.data.mensaje, 3000);
        buscarFolioTimbrado();
      } else {
        mostrarSnack("error", response.data.mensaje, 5000);
        buscarFolioTimbrado();
      }
      // 2300242707
    })
    .catch((e: any) => {
      // return false;
      console.log("Buscar folio  " + e);
    });
}

function reporteView() {
  router.push({ path: '/reporte' });
}

function salir() {
  storeLogin.usuario = "";
  router.push("/");
}

function mostrarSnack(color: any, msgSnack: any, time: any) {
  snackColor = color;
  msg = msgSnack;
  time = timeMensaje;
  snack.value = true;
}

function enviarEmail() {
  folioProp.value = folioUsuarioDto.value.folio;
  dialog2.value = true;
}

function cerraMail() {
  dialog2.value = false;
}

function agregarFolio() {
  visible.value = false;
  txtFolio.value = true;
}

function cancelarFolio() {
  visible.value = true;
  txtFolio.value = false;
}
</script>