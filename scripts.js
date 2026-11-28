let empresa = document.getElementById("nombreempresa");
let categoria = document.getElementById("operacion");
let fecha = document.getElementById("fechaoperacion")
let cantidad = document.getElementById("cantidad");
let precio = document.getElementById("precioaccion");
let comisiones = document.getElementById("comisiones");
let añadir = document.getElementById("añadir");
let lista = document.getElementById("listaoperaciones");
let cartera = document.getElementById("carteraposiciones")


let beneficiohtml = document.getElementById("beneficio");
let rentabilidadhtml = document.getElementById("rentabilidad");


let filtroempresa = document.getElementById("filtroempresa");
let filtroanio = document.getElementById("filtroaño");



let totalcapitalinvertido = document.getElementById("capitalinvertido");


let micartera = JSON.parse(localStorage.getItem("guardar")) || [];



function mostrarhistorial (invertir){

    let li = document.createElement("li");
    lista.appendChild(li);

     let fechaspan = document.createElement("span");
    fechaspan.textContent = invertir.fecha;
    li.appendChild(fechaspan);


    let empresaspan = document.createElement("span");
    empresaspan.textContent= invertir.empresa;
    li.appendChild(empresaspan);

    let tipospan = document.createElement("span");
    tipospan.textContent = invertir.categoria;
    li.appendChild(tipospan);

    let cantidadspan = document.createElement("span");
    cantidadspan.textContent = invertir.cantidad.toFixed(2);
    li.appendChild(cantidadspan);

    let preciospan = document.createElement("span");
    preciospan.textContent = invertir.precio.toFixed(2);
    li.appendChild(preciospan);

    let comisionesspan = document.createElement("span");
    comisionesspan.textContent = invertir.comisiones.toFixed(2);
    li.appendChild(comisionesspan);

    let totalspan = document.createElement("span");
    totalspan.textContent = invertir.total.toFixed(2);
    li.appendChild(totalspan);

    let beneficiospan = document.createElement("span");
    if (invertir.categoria === "venta") {
    beneficiospan.textContent = invertir.beneficio.toFixed(2) + " €";
} else {
    beneficiospan.textContent = "-";
}
    li.appendChild(beneficiospan);

    let eliminar = document.createElement("button");
    eliminar.textContent = "🗑️";
    eliminar.classList.add("botoneliminar");
    li.appendChild(eliminar);

    eliminar.addEventListener("click", function(){


            if (invertir.categoria === "compra" && invertir.cantidad > invertir.cantidadrestante) {

                alert("No puedes eliminar una compra que tiene acciones vendidas")
                return;
}



        micartera = micartera.filter(function(item){
            return invertir !== item;
        })
        recalcularcantidades()
       localStorage.setItem("guardar", JSON.stringify(micartera));

actualizarfiltros();
mostrararray();

actualizardatos();
    })

   
}


function mostrararray(){

    lista.innerHTML = "";

    let operacionesfiltradas = micartera.filter(function(invertir){

        let coincideempresa = filtroempresa.value === "todas" || invertir.empresa === filtroempresa.value;

        let anio = invertir.fecha.slice(0,4);

        let coincideanio = filtroanio.value === "todos" || anio === filtroanio.value;

        return coincideempresa && coincideanio;

    })

    operacionesfiltradas.forEach(function(invertir){
        mostrarhistorial(invertir);
    })

}

filtroempresa.addEventListener("change", mostrararray);

filtroanio.addEventListener("change", mostrararray);








añadir.addEventListener("click",function(){

console.log("ESTOY EJECUTANDO ESTE ARCHIVO");

if (
    empresa.value.trim() === "" ||
    fecha.value === "" ||
    cantidad.value === "" ||
    precio.value === "" ||
    comisiones.value === ""
) {
    alert("Rellena todos los campos antes de continuar");
    return;
}

if (
    !Number.isFinite(Number(cantidad.value)) ||
    !Number.isFinite(Number(precio.value)) ||
    !Number.isFinite(Number(comisiones.value)) ||
    Number(cantidad.value) <= 0 ||
    Number(precio.value) <= 0 ||
    Number(comisiones.value) < 0
) {
    alert("Introduce valores numéricos válidos");
    return;
}



    let invertir = {
        empresa: empresa.value.trim().toUpperCase(),
        categoria: categoria.value,
        fecha: fecha.value,
        cantidad: Number(cantidad.value),
        precio: Number(precio.value),
        comisiones: Number(comisiones.value),
        
    }

    if (invertir.categoria === "compra") {
    invertir.cantidadrestante = invertir.cantidad;

    console.log(invertir);
}

    if(invertir.categoria === "venta"){

        let accionesdisponibles = calcularacciones(invertir.empresa);

        if(invertir.cantidad > accionesdisponibles){
            console.log("No tienes suficientes acciones")
            alert("No tienes suficientes acciones para realizar esta venta");
            return;
        }else{
           let compras = obtenercompras(invertir.empresa);
invertir.coste = procesarventa(compras, invertir.cantidad);

console.log("VENTA:", invertir);

invertir.ingresos = invertir.cantidad * invertir.precio - invertir.comisiones;
invertir.beneficio = invertir.ingresos - invertir.coste;

        }
    }
   

    let total = 0;

 if (invertir.categoria === "compra"){
    
 total = (invertir.cantidad * invertir.precio) + invertir.comisiones;
 }else{
 total = (invertir.cantidad * invertir.precio) - invertir.comisiones;
 }
invertir.total = total;

    micartera.push(invertir);
    localStorage.setItem("guardar", JSON.stringify(micartera));

  filtroempresa.value = "todas";
filtroanio.value = "todos";

actualizarfiltros();
mostrararray();

actualizardatos();
   

  empresa.value = "";
categoria.value = "compra";
fecha.value = "";
cantidad.value = "";
precio.value = "";
comisiones.value = "";
})

actualizarfiltros();
mostrararray();
actualizardatos();






function calculartotalcompras(){
    let total = 0;

    micartera.forEach(function(invertir){

        if(invertir.categoria === "compra"){
            total += invertir.cantidad * invertir.precio;
            total += invertir.comisiones;
        }

        if(invertir.categoria === "venta"){
            total -= invertir.coste;
        }

    });

    return total;
}


function actualizardatos(){


     let capital = calculartotalcompras()
     let beneficio = calcularbeneficiototal()

    totalcapitalinvertido.textContent = capital.toFixed(2);
        beneficiohtml.textContent = beneficio.toFixed(2);

       

        if( capital > 0){

           rentabilidadhtml.textContent = (beneficio / capital * 100).toFixed(2);
        
        }else{
            rentabilidadhtml.textContent = "0.00";
        }
}

function calcularacciones(empresa){
let numeroacciones = 0;

micartera.forEach(function(invertir){

    if(empresa === invertir.empresa){
        if(invertir.categoria === "compra"){
            numeroacciones += invertir.cantidadrestante;
        }
        
    }
})

return numeroacciones;
}

function obtenerempresas(){

    let vacio = []

    micartera.forEach(function(invertir){
         if (vacio.indexOf(invertir.empresa) === -1) {
vacio.push(invertir.empresa);}

    })

    return vacio;
}




function actualizarfiltros(){

    let empresaactual = filtroempresa.value;
    let anioactual = filtroanio.value;

    filtroempresa.innerHTML = "";

    let opciontodas = document.createElement("option");
    opciontodas.value = "todas";
    opciontodas.textContent = "Todas las empresas";
    filtroempresa.appendChild(opciontodas);

    let empresas = obtenerempresas();

    empresas.sort();

    empresas.forEach(function(empresa){

        let opcion = document.createElement("option");
        opcion.value = empresa;
        opcion.textContent = empresa;

        filtroempresa.appendChild(opcion);

    })

    if(empresas.indexOf(empresaactual) !== -1){
        filtroempresa.value = empresaactual;
    }


    filtroanio.innerHTML = "";

    let opciontodos = document.createElement("option");
    opciontodos.value = "todos";
    opciontodos.textContent = "Todos los años";
    filtroanio.appendChild(opciontodos);

    let anios = [];

    micartera.forEach(function(invertir){

        let anio = invertir.fecha.slice(0,4);

        if(anios.indexOf(anio) === -1){
            anios.push(anio);
        }

    })

    anios.sort().reverse();

    anios.forEach(function(anio){

        let opcion = document.createElement("option");
        opcion.value = anio;
        opcion.textContent = anio;

        filtroanio.appendChild(opcion);

    })

    if(anios.indexOf(anioactual) !== -1){
        filtroanio.value = anioactual;
    }

}






function actualizaracciones(){

   let empresas = obtenerempresas();

    empresas.forEach(function(invertir){
      let numeroacciones =  calcularacciones(invertir);
      console.log(invertir, numeroacciones);
    })
   
}

function obtenercompras(empresa){

let compras = [];

micartera.forEach(function(invertir){

    if(empresa === invertir.empresa && invertir.categoria === "compra"){

            compras.push(invertir);
    }
})
    return compras;

}



function procesarventa(compras, cantidadvender){


    let costetotal = 0;
    
for (let i = 0; i < compras.length; i++){
    
    let cantidadcompra = compras[i].cantidadrestante 

    let cantidadutilizada;

if (cantidadvender <= cantidadcompra) {
    cantidadutilizada = cantidadvender;
} else {
    cantidadutilizada = cantidadcompra;
}

let costeventa = cantidadutilizada * compras[i].precio + cantidadutilizada / compras[i].cantidad * compras[i].comisiones
costetotal += costeventa;

    if (cantidadvender <= cantidadcompra) {

            compras[i].cantidadrestante = cantidadcompra - cantidadvender;

            cantidadvender = 0;
            break;
} else{
    compras[i].cantidadrestante = 0;
    cantidadvender = cantidadvender - cantidadcompra;
}
}
return costetotal;

}



function recalcularcantidades() {

    micartera.forEach(function(invertir){

        if(invertir.categoria === "compra"){

            invertir.cantidadrestante = invertir.cantidad;

        }
    })

    micartera.forEach(function(invertir){

        if(invertir.categoria === "venta"){

            let compras = obtenercompras(invertir.empresa);
          invertir.coste = procesarventa(compras, invertir.cantidad);
          console.log("VENTA:", invertir);
          invertir.ingresos = invertir.cantidad * invertir.precio - invertir.comisiones
          invertir.beneficio = invertir.ingresos - invertir.coste;
        }
    })




}





function calcularpreciomedio(empresa) {

    let recibir = obtenercompras(empresa);

    let acumularcoste = 0;
    let acumularacciones = 0;

    recibir.forEach(function(compra){

        let comisionrestante = compra.cantidadrestante / compra.cantidad * compra.comisiones
            acumularcoste += compra.cantidadrestante * compra.precio + comisionrestante
            acumularacciones += compra.cantidadrestante;
})

if (acumularacciones > 0) {
                return acumularcoste / acumularacciones;
}else{
    return 0;
}

    }



   function actualizarpreciomedio(){
    let resultados = [];
   let empresas = obtenerempresas();

empresas.forEach(function(empresa){

      let acciones = calcularacciones(empresa);

        if (acciones > 0) {

            let preciomedio = calcularpreciomedio(empresa);

            resultados.push({
                empresa: empresa,
                preciomedio: preciomedio,
                acciones: acciones
            });

        }
})
return resultados;

   }

   actualizarpreciomedio();

let resultados = actualizarpreciomedio();
console.log(resultados);




function mostrarcartera(){
    let resultados = actualizarpreciomedio()

    resultados.forEach(function(empresa) {

        let div = document.createElement("div");
        cartera.appendChild(div);

        let titulo = document.createElement("h3");
        titulo.textContent = empresa.empresa;
        div.appendChild(titulo);

        let acciones = document.createElement("p");
      acciones.textContent = "Acciones" + "   -   " + empresa.acciones.toFixed(2)
        div.appendChild(acciones);

        let preciomedio = document.createElement("p");
        preciomedio.textContent = "Precio medio" + "  -   " + empresa.preciomedio.toFixed(2) + " €";
        div.appendChild(preciomedio);
});
}

mostrarcartera();





function calcularbeneficiototal() {

    let beneficio = 0;

    micartera.forEach(function(invertir){

        if(invertir.categoria === "venta"){

            beneficio += invertir.beneficio;
        }
    })

    return beneficio;
}


function actualizardatosgenerales(){

    beneficiohtml.textContent = calcularbeneficiototal();
}
