# MyNatura

Aplicação web mobile-first feita sob medida para gestão diária de estoque, consulta rápida de preços no site da Natura e controle de vendas/parcelas. Desenvolvida em HTML, CSS e JavaScript, sem dependências de build ou frameworks externos.

## Motivação

A Sabrina minha namorada vende produtos da Natura e, no dia a dia, precisava lidar o tempo todo com anotações em papel e pesquisas repetidas de preço. Para resolver isso de um jeito simples, rápido e na palma da mão, resolvi construir este sistema sob medida para ela — com uma interface leve para usar no celular, mensagens próximas, logo personalizada e tudo organizado em um só lugar, inclusive com opção de adicionar à tela inicial do iPhone.

## Soluções que o App Traz

* **Fim das anotações soltas no papel:** Centraliza o controle de estoque (quantidade, valor pago opcional e preço de venda) e o acompanhamento das vendas e parcelas (`1x` a `4x`) sem depender de folhas espalhadas.
* **Menos tempo pesquisando preços:** Oferece uma aba de consulta rápida para buscar produtos ou códigos no site da Natura, guardar o histórico recente e levar o item direto para o cadastro do estoque.
* **Mais clareza nos ganhos e nas cobranças:** Calcula automaticamente o total de unidades, o lucro previsto e o cronograma de parcelas, destacando o que está no prazo, vence hoje ou passou da data, além de facilitar o envio de lembretes pelo WhatsApp.
* **Um espaço feito com a cara dela:** Traz boas-vindas personalizadas, prévia visual antes de salvar, temas claro/escuro/sistema, paletas prontas e customização por código hexadecimal (fundo, letras, botões e logo), salvando os dados localmente no navegador.

## Funcionalidades

* **Boas-Vindas e Identidade Personalizada:** Fluxo inicial interativo com saudação dedicada à Sabrina, logo customizada com coração e letra **S** ao centro e sincronização dinâmica de favicon, ícone Apple Touch e `manifest.json` via `Blob`/Canvas.
* **Meu Estoque:**
  * Cadastro de produtos com nome, quantidade opcional (padrão `1`), valor pago opcional e preço de venda.
  * Indicadores de total de unidades guardadas e lucro previsto.
  * Ajuste rápido de quantidade (`+` / `-`), exclusão com confirmação, busca em tempo real e atalho direto para buscar o item no site da Natura.
* **Consultar Site:** Busca rápida de produtos/códigos com abertura do site oficial, histórico das últimas consultas e envio direto do termo para o cadastro no estoque.
* **Controle de Vendas:**
  * Registro de cliente, WhatsApp, itens vendidos, valor total, parcelamento (`1x` a `4x`), primeira data combinada e lembrete opcional.
  * Geração automática do cronograma de parcelas, badges de status (`Tá no prazo`, `É hoje!`, `Passou da data`), visualização completa em modal, link pré-preenchido para o WhatsApp e marcação de venda como paga.
* **Aparência e Temas:**
  * Paletas pré-definidas (*Natura Laranja*, *Floresta Verde*, *Índigo Moderno*) e modo **Personalizada (Hex)** com seletor de cor e campo hexadecimal para fundo, letras, botões e logo.
  * Modos **Padrão do sistema**, **Claro** e **Escuro**, com prévia ao vivo antes de salvar e reset para o padrão.
* **Persistência Local e Mobile:** Dados salvos no navegador via `localStorage` (`estoqueNatura`, `historicoNatura`, `fiadoNatura` e `preferenciasMyNatura`), navegação por barra inferior e menu lateral com suporte a gesto de deslizar (*swipe*), além de instruções para adicionar à tela inicial do iPhone.

## Como Executar

1. Baixe ou clone este repositório.
2. Abra o arquivo `index.html` diretamente em qualquer navegador moderno (ou sirva via um servidor estático local, como `npx serve` ou extensão *Live Server*).

> **Observação sobre armazenamento:** Como os dados ficam armazenados no `localStorage` do navegador, limpar os dados do site ou trocar de aparelho/navegador sem exportar os dados fará com que os registros locais não apareçam automaticamente no novo ambiente.
