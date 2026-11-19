const btn1 = document.getElementById("btn1");
const btn2 = document.getElementById("btn2");
const tela = document.querySelector(".container");

btn1.addEventListener("click", () => {
    tela.classList.add("dark");
    tela.classList.remove("light");
});

btn2.addEventListener("click", () => {
    tela.classList.add("light");
    tela.classList.remove("dark");
});