const cep = document.getElementById("cep");
const rua = document.getElementById("rua");
const bairro = document.getElementById("bairro");
const cidade = document.getElementById("cidade");
const estado = document.getElementById("estado");

async function buscarCep(){
    const valordoCep = cep.value;
    const url = `https://viacep.com.br/ws/${valordoCep}/json/`; 

    rua.value = ""
    bairro.value = ""
    cidade.value = ""
    estado.value = ""

    await fetch(url)
    .then(resposta => resposta.json())
    .then(json => {
        rua.value = json.logradouro;
        bairro.value = json.bairro;
        cidade.value = json.localidade;
        estado.value = json.uf;
    }).catch(erro => {
        alert(`Erro ao consultar CEP`)
    })
}

cep.addEventListener("blur", e => {
    buscarCep();

})