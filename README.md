# Comercial Narcizo — demonstração de vitrine digital

Site estático em HTML, CSS e JavaScript, criado como proposta independente de presença digital para o Comercial Narcizo, em Lagoa Grande (PE). **Não é um site oficial nem foi aprovado pelo estabelecimento.** Nomes, fotografias, preços e datas de promoção apresentados no protótipo são exemplos ilustrativos.

## Executar localmente

Abra `index.html` no navegador. Para testar mais próximo de uma publicação web, sirva a pasta com qualquer servidor HTTP estático, por exemplo:

```sh
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`. Não há dependências de instalação nem etapa de compilação. As fotografias de demonstração carregam de um serviço externo; o restante do site é estático.

## Atualizar promoções

Edite `promocoes.js`. Cada objeto usa esta estrutura:

```js
{
  nome: "Nome autorizado do produto",
  categoria: "hortifruti",
  precoAnterior: null, // ou número, por exemplo 8.5
  precoPromocional: 5.49,
  unidade: "kg",
  marca: null, // opcional
  disponibilidade: "Disponibilidade ilustrativa",
  imagem: "assets/images/produto.jpg",
  dataInicial: "2026-12-01",
  dataFinal: "2026-12-31",
  status: "publicada" // use "rascunho" para ocultar
}
```

- Categorias usadas no site: `hortifruti`, `mercearia`, `laticinios`, `bebidas`, `carnes`, `higiene` e `limpeza`.
- `marca` é opcional; use `null` enquanto não houver uma marca confirmada.
- `disponibilidade` é opcional e deve mostrar apenas texto autorizado, como `Disponível na loja` ou `A confirmar`.
- Use a busca para localizar nome ou marca.
- Use o seletor de ordenação para mostrar as ofertas mais recentes, pelo menor preço ou pelo maior preço.
- As datas devem usar `AAAA-MM-DD`. Uma promoção só aparece quando seu status é `publicada` e a data atual está entre as datas inicial e final, inclusive.
- Para editar uma oferta, altere os campos do objeto. Para removê-la, apague o objeto da lista ou mude seu status para `rascunho`.
- Use valores, unidade, nome, imagem e período conferidos e autorizados pelo estabelecimento. Os dados já incluídos são fictícios e devem ser substituídos antes de qualquer apresentação como oferta real.
- Imagens próprias podem ser adicionadas em `assets/images/` e referenciadas, por exemplo, como `assets/images/tomate.jpg`.
- Prefira arquivos WebP ou JPEG otimizados, com dimensões adequadas ao uso; as imagens de cartões são carregadas sob demanda.

## Contato autorizado da DuoWeb

Edite `config.js` e preencha pelo menos um dos campos abaixo com o canal oficial e autorizado da DuoWeb:

```js
window.DUOWEB_CONTACT = {
  email: "contato@exemplo.com",
  whatsapp: "55DDDNUMERO"
};
```

O número do WhatsApp deve incluir DDI, DDD e número, somente com dígitos (11 a 15 dígitos). Quando WhatsApp e e-mail estiverem válidos, o botão prioriza WhatsApp; sem um contato válido, o site mostra uma instrução no lugar de inventar um endereço ou número. Este canal é da DuoWeb, nunca do supermercado.

## Dados comerciais da loja

Edite `dados-loja.js` para configurar separadamente as informações autorizadas do Comercial Narcizo:

- Nome, endereço completo, bairro e ponto de referência.
- Telefone, WhatsApp e link exato de localização no Google Maps.
- Horários por dia da semana, intervalos, dias fechados e feriados.
- Formas de pagamento e serviços oferecidos.
- Instagram, Facebook e data da última atualização das ofertas.

Todas as informações começam vazias ou pendentes. Não preencha com dados reais sem autorização. Quando um campo está vazio, o site mostra uma indicação de confirmação pendente e oculta canais que não podem ser ativados com segurança.

O quadro de horários aceita configurações como `"09:00"` e `"18:00"` e permite marcar um dia como fechado. Nenhum horário fictício é exibido automaticamente.

## Publicar no GitHub Pages

1. Envie todos os arquivos desta pasta para a raiz de um repositório GitHub.
2. No repositório, abra **Settings → Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**, escolha a branch principal e a pasta **/(root)** e salve.
4. Aguarde a publicação indicada na mesma tela. O GitHub fornecerá a URL do site.

O projeto não requer compilação. Cada atualização publicada de `promocoes.js` altera as ofertas exibidas.

## Antes de apresentar ao estabelecimento

Peça autorização para usar o nome comercial, logotipo e fotografias; confirme os dados abaixo e substitua todo conteúdo demonstrativo. Não divulgue ofertas até validar preço, disponibilidade e validade com a loja.

- Endereço completo e localização precisa no mapa.
- Telefone e número de WhatsApp oficiais, com autorização para contato.
- Dias e horários de funcionamento, incluindo feriados.
- História, descrição, diferenciais e canais sociais oficiais.
- Fotografias autorizadas da fachada, interior e produtos.
- Lista de produtos e categorias realmente disponíveis.
- Ofertas verdadeiras, preços, unidades, estoque e datas de vigência.
- Responsável pela aprovação e frequência de atualização do conteúdo.

## Observações

- O endereço e o link de rota permanecem pendentes até confirmação pela loja. A arte do mapa é somente decorativa.
- O contato oficial da loja não está simulado; o CTA de proposta usa apenas o canal autorizado configurado em `config.js`.
- As imagens externas são ilustrativas e dependem de conexão. Se uma imagem não carregar, a página preserva o cartão e mostra um espaço reservado.
- O favicon e a arte Open Graph são provisórios e identificam este projeto como demonstração independente.
- O projeto usa identidade tipográfica provisória e não reproduz logotipos oficiais.
