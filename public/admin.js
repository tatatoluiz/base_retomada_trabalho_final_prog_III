"use strict";

// Roteiro: implemente uma tarefa por vez e confira o resultado na interface.
// catalogo.js já oferece consultarApi(caminho, opcoes), carregarMusicas(),
// limparSelecao(), mostrarMensagem(id, texto, erro) e definirCatalogoOcupado(bool).
// consultarApi retorna o JSON em sucesso e lança Error em HTTP/rede inválidos.
// estadoCatalogo.musicaSelecionada contém o detalhe da música selecionada.
// O evento musica-selecionada entrega esse detalhe em evento.detail, ou null.
// IDs: formulario-musica, nome, artista, salvar-musica, excluir-musica,
// nova-musica, titulo-formulario e estado-formulario.
// Os controles de escrita ficam desabilitados no HTML enquanto são tarefas.
// Não basta habilitar um botão: integre a operação e trate sua resposta.

let idEmEdicao = null;
let salvamentoEmAndamento = false;

function apresentarSelecao(evento) {
  const musica = evento.detail;
  const botaoSalvar = document.getElementById("salvar-musica");

  idEmEdicao = musica ? musica.id : null;
  if(idEmEdicao==null){
    document.getElementById("excluir-musica").disabled = true;
  }else{
    document.getElementById("excluir-musica").disabled = false;
  }
  document.getElementById("nome").value = musica ? musica.nome : "";
  document.getElementById("artista").value = musica ? musica.artista.nome : "";
  document.getElementById("titulo-formulario").textContent = musica ? "Editar música" : "Cadastrar música";
  botaoSalvar.textContent = musica ? "Salvar alterações" : "Cadastrar";
  botaoSalvar.disabled = false;
  document.getElementById("nova-musica").disabled = false;
  document.getElementById("nova-musica").textContent = "Nova música";
  mostrarMensagem("estado-formulario", musica ? "Dados carregados para edição. A exclusão ainda está pendente." : "");
}

async function salvarMusica(evento) {
  evento.preventDefault();

  if (salvamentoEmAndamento) return;

  const campoNome = document.getElementById("nome");
  const campoArtista = document.getElementById("artista");
  const botaoSalvar = document.getElementById("salvar-musica");
  const botaoNova = document.getElementById("nova-musica");
  const id = idEmEdicao;
  const editando = id !== null;
  const nome = campoNome.value.trim();
  const artista = campoArtista.value.trim();

  if (!nome || !artista) {
    mostrarMensagem("estado-formulario", "Informe o nome da música e o artista.", true);
    return;
  }

  salvamentoEmAndamento = true;
  botaoSalvar.disabled = true;
  botaoNova.disabled = true;
  campoNome.disabled = true;
  campoArtista.disabled = true;
  definirCatalogoOcupado(true);

  try {
    const caminho = editando ? "/api/musicas/" + encodeURIComponent(id) : "/api/musicas";
    const musica = await consultarApi(caminho, {
      method: editando ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: nome, artista: artista })
    });

    limparSelecao();
    const atualizouCatalogo = await carregarMusicas();
    if (!atualizouCatalogo) {
      mostrarMensagem(
        "estado-formulario",
        "Música " + (editando ? "atualizada" : "cadastrada") + " com ID " + musica.id
          + ", mas não foi possível atualizar o catálogo. Use Atualizar.",
        true
      );
      return;
    }

    mostrarMensagem(
      "estado-formulario",
      "Música " + (editando ? "atualizada" : "cadastrada") + " com ID " + musica.id + "."
    );
  } catch (erro) {
    mostrarMensagem("estado-formulario", erro.message, true);
  } finally {
    salvamentoEmAndamento = false;
    campoNome.disabled = false;
    campoArtista.disabled = false;
    definirCatalogoOcupado(false);
    botaoSalvar.disabled = false;
    botaoNova.disabled = false;
  }
}

function prepararCadastro() {
  if (salvamentoEmAndamento) return;
  limparSelecao();
  document.getElementById("nome").value = "";
  document.getElementById("artista").value = "";
  document.getElementById("nome").focus();
}

async function excluirMusica() {
  if (salvamentoEmAndamento){
    return
  }

    if (idEmEdicao==null){
    return
  }
  const idDeletado=idEmEdicao
  const confirmar=window.confirm("Tem certeza que deseja excluir essa música?")
  if(confirmar){
    try{
      salvamentoEmAndamento = true;
      definirCatalogoOcupado(true);
      const resultado = await consultarApi(`/api/musicas/${idDeletado}`, {method:"DELETE"})

      limparSelecao()
      
    const atualizouCatalogo = await carregarMusicas();
    if (!atualizouCatalogo) {
      mostrarMensagem(
        "estado-formulario",
        "Música deletada com ID " + idDeletado
          + ", mas não foi possível atualizar o catálogo. Use Atualizar.",
        true
      );
      return;
    }
      mostrarMensagem("estado-formulario",resultado.mensagem,false)
    }catch(erro){
      mostrarMensagem("estado-formulario",erro.message,true)
    }finally{
      salvamentoEmAndamento=false;
      definirCatalogoOcupado(false)
    }
  }else{
    mostrarMensagem("estado-formulario","Exclusão cancelada",false)
    return
  }

  
}
document.getElementById("excluir-musica").disabled = true;
document.getElementById("excluir-musica").addEventListener("click", excluirMusica);
document.getElementById("salvar-musica").disabled = false;
document.getElementById("salvar-musica").textContent = "Cadastrar";
document.getElementById("titulo-formulario").textContent = "Cadastrar música";
document.getElementById("formulario-musica").addEventListener("submit", salvarMusica);
document.addEventListener("musica-selecionada", apresentarSelecao);
document.getElementById("nova-musica").addEventListener("click", prepararCadastro);
document.getElementById("nova-musica").disabled = false;
document.getElementById("nova-musica").textContent = "Nova música";
