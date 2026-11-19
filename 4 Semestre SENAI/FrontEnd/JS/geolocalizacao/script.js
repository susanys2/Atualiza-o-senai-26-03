if ("geolocation" in navigator){
    console.log("Tem Localização");
}else{
    alert("Não Suporta Localização");
}
navigator.geolocation.getCurrentPosition(
    (position) => {    
        document.write(position.coords.latitude ,
            position.coords.longitude
        );                
    }
);
