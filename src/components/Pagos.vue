<template>
  <div>
    <h1 class="text-center">DETALLE DE PAGOS EN PPD {{ props.convenio }}</h1>
    <v-table>
      <thead>
        <tr>
          <th class="text-left">
            ID
          </th>
          <th class="text-left">
            FOLIO PAGO
          </th>
          <th class="text-left">
            FORMA DE PAGO
          </th>
          <th class="text-left">
            SALDO ANTERIOR
          </th>
          <th class="text-left">
            IMPORTE PAGADO
          </th>
          <th class="text-left">
            IMPORTE INSOLUTO
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in desserts" :key="item.name">
          <td>{{ item.name }}</td>
          <td>{{ item.calories }}</td>
        </tr>
      </tbody>
    </v-table>

    <v-btn color="green">AGREGAR PAGO</v-btn>

    <v-card class="ma -10 elevation-5">
      <v-text-field hide-details="auto" class="mb-3" prepend-icon="mdi-account-settings-outline" label="FOLIO DEL PAGO"
        v-model="folioUsuarioDto.folio" @keyup.enter="buscarFolio">
      </v-text-field> {{ complemetoPago.folioPago }}
      <v-autocomplete prepend-icon="mdi-cash" label="Selecione forma De Pago" :items="tipoPago" item-title="descripcion"
        item-value="id" v-model="complemetoPago.formaDePago"></v-autocomplete>

      <h1 class="text-center" color="red">Totales</h1>
      <h2 class="text-center"> SubTotal : {{ datosfacturacion.subTotal }}</h2>
      <h2 class="text-center">Descuento : {{ datosfacturacion.descuento }}</h2>
      <h2 class="text-center">Total : {{ datosfacturacion.total }}</h2>
      <v-container>
        <v-row>
          <v-col cols="6"></v-col>
          <v-col cols="3"></v-col>
          <v-col cols="3"> <v-btn color="orange" elevation="12" @click="EnviarFactura">TIMBRAR COMPLEMENTO DE PAGO</v-btn>
          </v-col>
        </v-row>
      </v-container>
    </v-card>
  </div>
</template>


<script  lang="ts"   setup    >
import { ComplementoDto } from "@/Clases/ComplementoDto";
import axios from "axios";
import { loginStore } from "@/store/app";
import { ref, onMounted } from "vue";
import { PagosDto } from "@/Clases/PagosDto";
const storeLogin = loginStore();
const datosfacturacion = ref(new ComplementoDto());
const datosFactura: any = ref([]);
const complemetoPago = ref(new PagosDto())


const props = defineProps(['convenio'])

let total = ref(0.00);
let subtotal = ref(0.00)
let descuento = ref(0.00)

const folioUsuarioDto = ref({
  usuario: storeLogin.usuario,
  folio: "2300242628",
});

let desserts: [
  {
    name: 'Frozen Yogurt',
    calories: 159,
  },
  {
    name: 'Ice cream sandwich',
    calories: 237,
  },
  {
    name: 'Eclair',
    calories: 262,
  },
  {
    name: 'Cupcake',
    calories: 305,
  },
  {
    name: 'Gingerbread',
    calories: 356,
  },
  {
    name: 'Jelly bean',
    calories: 375,
  },
  {
    name: 'Lollipop',
    calories: 392,
  },
  {
    name: 'Honeycomb',
    calories: 408,
  },
  {
    name: 'Donut',
    calories: 452,
  },
  {
    name: 'KitKat',
    calories: 518,
  },
]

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

function EnviarFactura() {
  complemetoPago.value.folioConvenio = props.convenio;
  complemetoPago.value.folioPago = folioUsuarioDto.value.folio;
  complemetoPago.value.usuario = folioUsuarioDto.value.usuario;

  console.log(datosfacturacion.value);
  console.log(complemetoPago.value)

  axios
    .post(storeLogin.link + "Formatos/timbrarPPD", complemetoPago.value)
    .then((response: any) => {
    })
    .catch((e: any) => {
      // return false;
      console.log("Buscar folio  " + e);
    });
}

function buscarFolio() {
  subtotal.value = 0;
  descuento.value = 0;
  total.value = 0;

  console.log(complemetoPago.value.folioPago)

  axios
    .post(storeLogin.link + "facturacion", folioUsuarioDto.value)
    .then((response: any) => {

      datosFactura.value = response.data.datosFactura;
      datosfacturacion.value = response.data.datosFacturacion;

      calcularTotales();
    })
    .catch((e: any) => {
    });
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

  complemetoPago.value.impPagado = +total.value.toFixed(2);
}


</script>