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

function apresentarSelecao(evento) {
  let musica = evento.detail;
  document.getElementById("nome").value = musica ? musica.nome : "";
  document.getElementById("artista").value = musica ? musica.artista.nome : "";
  mostrarMensagem("estado-formulario", musica ? "Dados consultados. Edição e exclusão pendentes de integração." : "");
}

let cadastroEmAndamento = false;

async function salvarMusica(evento) {
  evento.preventDefault();

  if (cadastroEmAndamento) return;

  const campoNome = document.getElementById("nome");
  const campoArtista = document.getElementById("artista");
  const botaoSalvar = document.getElementById("salvar-musica");
  const nome = campoNome.value.trim();
  const artista = campoArtista.value.trim();

  if (!nome || !artista) {
    mostrarMensagem("estado-formulario", "Informe o nome da música e o artista.", true);
    return;
  }

  cadastroEmAndamento = true;
  botaoSalvar.disabled = true;
  campoNome.disabled = true;
  campoArtista.disabled = true;
  definirCatalogoOcupado(true);

  try {
    const musica = await consultarApi("/api/musicas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: nome, artista: artista })
    });

    limparSelecao();
    const atualizouCatalogo = await carregarMusicas();
    if (!atualizouCatalogo) {
      mostrarMensagem(
        "estado-formulario",
        "Música cadastrada com ID " + musica.id + ", mas não foi possível atualizar o catálogo. Use Atualizar.",
        true
      );
      return;
    }

    mostrarMensagem("estado-formulario", "Música cadastrada com ID " + musica.id + ".");
  } catch (erro) {
    mostrarMensagem("estado-formulario", erro.message, true);
  } finally {
    cadastroEmAndamento = false;
    campoNome.disabled = false;
    campoArtista.disabled = false;
    definirCatalogoOcupado(false);
    botaoSalvar.disabled = false;
  }
}
// TODO 2 — EDIÇÃO: aproveitar apresentarSelecao para guardar o ID em edição,
// preencher os campos e mudar título/botão. Em salvarMusica, selecionar PUT
// /api/musicas/:id para uma música em edição, com o mesmo JSON. HTTP 200
// retorna o detalhe atualizado. Criar prepararCadastro para limparSelecao(),
// limpar campos e voltar ao modo POST; ligar e habilitar nova-musica.
// Durante o envio, desabilitar controles e usar definirCatalogoOcupado(true).
// Restaurar controles no finally; não perder os campos quando ocorrer falha.

// TODO 3 — EXCLUSÃO: criar excluirMusica(), exigir seleção e window.confirm,
// e enviar DELETE /api/musicas/:id somente após confirmar. HTTP 200 retorna
// {mensagem,musica}. Limpar seleção/formulário, await carregarMusicas() e
// mostrar resultado. Ligar excluir-musica e habilitá-lo apenas com seleção.
// Cancelar a confirmação não altera dados. Tratar falhas e envio duplicado.
function excluirMusica(){
  
}
document.getElementById("salvar-musica").disabled = false;
document.getElementById("salvar-musica").textContent = "Cadastrar";
document.getElementById("formulario-musica").addEventListener("submit", salvarMusica);
document.addEventListener("musica-selecionada", apresentarSelecao);
