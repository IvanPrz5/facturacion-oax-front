export class Rules {
  maximoDeCaracteres = (value: any, digitosMax: number) => {
    if (value?.length <= digitosMax) return true;
    return "Máximo de " + digitosMax + " carácteres ";
  };

  minimoDeCaracteres = (value: any, digitosMin: number) => {
    if (value?.length > digitosMin) return true;

    return "Mínimo de " + (digitosMin + 1) + " carácteres ";
  };
  
  numero=(value:string)=>{
    if (/[09]/.test(value) ) return true;

    return 'Solo son numeros'
  };
    rfc=(value:string)=>{
            if (/[A-ZÑ&]{3,4}[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|1[0-9]|2[0-9]|3[0-1])(?:[A-Z\d]{3})/.test(value) ) return true;

            return 'rfc no cumple la extructura'
    };
    requerido= (value:any) => {
          if (value) return true

          return 'Campo requerido'   
        };

    emailRules= (value:string) => {
        if (/.+@.+\..+/.test(value)) return true
        return 'El correo no tiene formato correcto'
      };



}