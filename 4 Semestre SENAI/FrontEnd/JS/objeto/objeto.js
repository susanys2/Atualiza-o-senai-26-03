
const objetoLiteral = [
    {
        cidade: "Andradina-SP",
        estado: "São Paulo",
        pais: "Brasil"
    },
    {
        cidade: "Tres Lagoas",
        estado: "Mato Grosso do Sul",
        pais: "Brasil"
    }
]

document.getElementById("resultado").innerHTML = `
    <p>Primeira Cidade</p>
    <p>Cidade: ${objetoLiteral[0].cidade}</p>
    <p>Estado: ${objetoLiteral[0].estado}</p>
    <p>País: ${objetoLiteral[0].pais}</p>
    <p>Segunda Cidade</p>
    <p>Cidade: ${objetoLiteral[1].cidade}</p>
    <p>Estado: ${objetoLiteral[1].estado}</p>
    <p>País: ${objetoLiteral[1].pais}</p>
`;