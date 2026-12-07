function avaliarPerfil(){

    let p1 = Number(document.getElementById('p1').value);
    let p2 = Number(document.getElementById('p2').value);
    let p3 = Number(document.getElementById('p3').value);

    let total = p1 + p2 + p3;

    let resultado = document.getElementById('resultado');

    if(total === 3){
        resultado.innerHTML =
        "🚀 Você tem um forte perfil empreendedor!";
    }
    else if(total >= 2){
        resultado.innerHTML =
        "💡 Você possui potencial para empreender.";
    }
    else{
        resultado.innerHTML =
        "📚 Continue desenvolvendo suas habilidades.";
    }
}

function calcularLucro(){

    let receita =
    Number(document.getElementById("receita").value);

    let custo =
    Number(document.getElementById("custos").value);

    let lucro = receita - custo;

    document.getElementById("lucro").innerHTML =
    "Lucro estimado: R$ " + lucro.toFixed(2);
}