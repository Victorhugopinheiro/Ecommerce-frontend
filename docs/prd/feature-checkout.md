# PRD — Página de checkout

> Tipo: PRD de feature · Data: 2026-12-03
> **Status:** Aguardando implementação
>
> <!-- Valores possíveis: "Aguardando implementação" | "Implementada". Atualize para "Implementada" quando todas as specs estiverem concluídas. -->

## 1. Visão geral

Esta feature é a página em que a pessoa termina de informar a compra depois de clicar em **FINALIZAR COMPRA** no carrinho.

A página segue o desenho de referência: uma faixa azul de ambiente seguro, contato e endereço à esquerda, resumo do pedido à direita e, na continuação, a escolha do frete e o pagamento. No celular, essas regiões ficam uma abaixo da outra. Data de nascimento não existe nesta página.

A pessoa preenche contato, endereço e pagamento. O CEP consulta a rota que a loja já tem e devolve a cidade, a UF e as opções de frete. Se tudo estiver válido, a página avisa que os dados foram conferidos e mantém o que foi digitado. Não cria pedido e não cobra.

## 2. Problema que resolve

O botão **FINALIZAR COMPRA** do carrinho não leva a lugar nenhum. A pessoa separa os produtos e não tem onde informar quem recebe, para onde enviar, qual frete aceita e como pretende pagar.

Sem essa página, o frete continua só como uma frase no carrinho ("o frete é calculado no checkout") e os dados da compra não são conferidos.

## 3. Público-alvo

Cliente da loja, no Brasil, no computador ou no celular, já autenticado, com pelo menos um item no carrinho, que quer informar a entrega e a forma de pagamento antes de um pedido existir.

Não é visitante anônimo. Não é o painel da loja. Compra sem login fica fora deste recorte, mesmo que o serviço de pedidos saiba lidar com visitante.

## 4. Objetivo do recorte atual

Entregar a página `/checkout`, fiel à estrutura da referência, com formulários validados, resumo ligado ao carrinho atual e frete vindo da rota `POST /api/shipping/validateCep`.

O resultado visível: a pessoa autenticada com itens abre a página pelo carrinho, vê o pedido, informa contato e endereço, escolhe um frete devolvido pela rota, escolhe PIX ou cartão e, ao finalizar com dados válidos, recebe um aviso. O conjunto conferido permanece no formulário. Nenhum pedido é criado e nenhum valor é cobrado.

## 5. Funcionalidades

**Essenciais:**

- Levar **FINALIZAR COMPRA** do carrinho para `/checkout` e fechar o carrinho.
- Barrar quem não está autenticado e quem está com o carrinho vazio.
- Faixa "ESTE É UM AMBIENTE 100% SEGURO".
- Contato: e-mail, nome completo, celular e CPF, com indicação visual quando o campo é válido.
- Entrega: CEP, endereço, número, bairro e complemento. Cidade e UF aparecem depois que o CEP é aceito. Rua e bairro não são preenchidos pela consulta.
- Resumo do carrinho: itens, quantidade editável, subtotal, entrega e total.
- Frete com as opções devolvidas pela rota, não com os dois prazos fixos do desenho.
- Pagamento: cartão de crédito ou PIX. No cartão, número, nome impresso, validade, CVV e a linha única de 12x.
- Botão **Finalizar compra** que só confirma a conferência.
- Botão **Fale conosco pelo Whatsapp** para o número 11 97065-0641.
- Frase de que, ao prosseguir, a pessoa concorda com os Termos de Serviço.

**Desejáveis:**

- Nenhum neste recorte. O que não é essencial está fora do escopo.

## 6. Fora do escopo

- Data de nascimento.
- Aviso de "produto em alta" ou de estoque acabando.
- Cupom e vale-presente.
- Opção de salvar os dados para a próxima compra.
- Boleto.
- Criar pedido, cobrar, gerar PIX, gerar boleto ou enviar o conjunto de checkout para o serviço de pedidos.
- Guardar número do cartão, nome impresso, validade ou CVV em qualquer conjunto, registro ou mensagem.
- Preencher rua ou bairro com o retorno do CEP.
- Frete grátis e frete expresso com preço e prazo fixos do desenho de referência.
- Escolher de 1x a 11x. A única parcela exibida é 12x, sem juros.
- Compra de visitante sem login.
- Página de Termos de Serviço. A frase aparece; o destino dela não é criado aqui.
- Trocar a navegação global da loja.
- Sugestões de "compre junto" que o carrinho já mostra.
- Preço riscado ao lado do preço do item.

## 7. Regras de negócio

- Regra 1: Só uma pessoa autenticada, com pelo menos um item no carrinho, usa o formulário. Sem autenticação, a página pede para entrar na conta e aponta para `/login`. Com carrinho vazio, explica que não há itens e não oferece finalizar.
- Regra 2: O botão **FINALIZAR COMPRA** do carrinho, quando há itens, abre `/checkout` e fecha o carrinho. Sem itens, continua desabilitado, como já é hoje.
- Regra 3: Não existe campo de data de nascimento.
- Regra 4: Contato obrigatório: e-mail válido, nome completo com pelo menos nome e sobrenome, celular com DDD (10 ou 11 dígitos) e CPF com dígitos verificadores válidos.
- Regra 5: Endereço obrigatório: CEP, rua, número e bairro. Complemento é opcional. O país do conjunto é Brasil e não há campo de país.
- Regra 6: Com CEP de 8 dígitos e carrinho com itens, a página consulta `POST /api/shipping/validateCep`, enviando o CEP e os itens atuais (identificador do produto, quantidade, tamanho, modelo e nome, quando existirem). A consulta se repete quando o CEP de 8 dígitos muda ou quando os itens mudam.
- Regra 7: Se a consulta aceita o CEP, a página mostra cidade e UF ao lado do CEP e não altera rua, número, bairro nem complemento. Cidade e UF não entram no conjunto de checkout: o contrato de pedido não recebe esses dois campos do formulário; o serviço os descobre pelo CEP.
- Regra 8: As opções de frete são as devolvidas em `shipping`. Cada uma tem serviço, transportadora quando houver, preço e prazo em dias. A rota já manda no máximo duas: a mais barata e, se for outra, a mais rápida. A mais barata, que vem primeiro, começa selecionada. A pessoa pode trocar para a outra.
- Regra 9: Subtotal é o total que o carrinho já informa, antes do frete. Entrega é o preço da opção selecionada. Total é subtotal mais entrega. Antes de existir opção selecionada, a entrega aparece como "A calcular", nunca como grátis. R$ 0,00 só aparece se a opção escolhida custar zero.
- Regra 10: Aumentar, diminuir e tirar a última unidade de um item usam o mesmo comportamento do carrinho. Diminuir a última unidade tira o item. Se o carrinho esvazia, some o frete e não dá para finalizar.
- Regra 11: Pagamento é `CREDIT_CARD` ou `PIX`. Cartão começa selecionado. Em PIX, os campos do cartão e a linha de parcelas ficam ocultos e não são exigidos.
- Regra 12: No cartão, a página exige número com verificação de cartão, nome impresso com pelo menos nome e sobrenome, validade mês/ano que não esteja vencida e CVV de 3 ou 4 dígitos. Esses quatro dados não entram no conjunto de checkout.
- Regra 13: A parcela é uma linha só: "12x de" o total dividido por 12, sem juros, mais o total à vista. Não há outras quantidades de parcela. O valor de cada parcela é arredondado para centavos só na exibição. O valor à vista é o total exato.
- Regra 14: **Finalizar compra** não envia dados e não muda de página. Com o formulário válido e um frete selecionado, mostra o aviso "Dados conferidos." e deixa o formulário como está. O conjunto permanece só nesta página; recarregar apaga o que foi digitado.
- Regra 15: O conjunto de checkout, quando a conferência passa, contém nome, e-mail, CPF, telefone, itens do carrinho, identificador do frete escolhido, forma de pagamento (`CREDIT_CARD` ou `PIX`) e endereço (rua, número, bairro, complemento se houver, CEP e país Brasil). Não contém dados do cartão, cidade, UF nem identificação digitada da pessoa: a sessão já diz quem está logado, e nada disso é enviado.
- Regra 16: O WhatsApp abre conversa com 11 97065-0641 (`https://wa.me/5511970650641`) e não cobre o botão de finalizar.
- Regra 17: Uma resposta antiga de CEP não pode substituir uma resposta mais nova. Enquanto a consulta corre, não dá para finalizar e a entrega volta a "A calcular".

## 8. Fluxos principais

### Fluxo 1 — Chegar no checkout

1. A pessoa autenticada abre o carrinho com itens.
2. Aciona **FINALIZAR COMPRA**.
3. O carrinho fecha e a página `/checkout` abre.
4. Ela vê a faixa de ambiente seguro, o resumo dos mesmos itens e o restante do formulário vazio, com cartão já marcado e entrega "A calcular".

### Fluxo 2 — Informar contato, endereço e frete

1. A pessoa preenche e-mail, nome, celular e CPF.
2. Informa o CEP. Com 8 dígitos, a página consulta a rota.
3. Cidade e UF aparecem. Ela digita rua, número, bairro e, se quiser, complemento.
4. As opções de frete aparecem. A mais barata já está marcada. O resumo soma essa entrega ao subtotal.
5. Se mudar a quantidade, o carrinho atualiza e o frete é consultado de novo.

### Fluxo 3 — Conferir o pagamento

1. No cartão, a pessoa preenche número, nome, validade e CVV e vê só "12x" do total.
2. Ou marca PIX, e os campos do cartão somem.
3. Aciona **Finalizar compra**.
4. Se faltar algo ou houver campo inválido, a mensagem fica no campo e não há aviso de sucesso.
5. Se estiver válido, aparece "Dados conferidos." A página não muda e nenhum pedido é criado.

### Fluxo 4 — Falar no WhatsApp

1. A pessoa aciona **Fale conosco pelo Whatsapp**.
2. Abre a conversa com 11 97065-0641, sem perder o que já digitou na loja.

## 9. Critérios de aceite

- A pessoa autenticada com itens consegue abrir `/checkout` pelo botão do carrinho.
- A pessoa sem autenticação não consegue finalizar e vê o caminho para `/login`.
- O carrinho vazio não oferece finalizar.
- A página não pede data de nascimento, cupom, boleto nem autorização para salvar dados.
- O CEP válido mostra cidade e UF e não preenche rua nem bairro.
- O frete listado é o que a rota devolve, e o total soma o subtotal do carrinho com a opção marcada.
- Alterar a quantidade altera o mesmo carrinho da loja e recalcula o frete.
- PIX não exige cartão. Cartão inválido não passa. Número, validade e CVV não aparecem no conjunto conferido.
- Com dados válidos, o aviso "Dados conferidos." aparece e a página não cria pedido nem cobra.
- O WhatsApp abre a conversa do número 11 97065-0641.

## 10. Stack

A loja já usa Next.js, React, TypeScript e Tailwind. Os formulários desta página são validados com Zod, no padrão de formulário que o projeto já exige. O visual usa os componentes shadcn já adotados na loja. Itens, quantidades e subtotal vêm dos hooks de carrinho que a loja já usa para listar, alterar quantidade e remover. O frete usa a rota existente `POST /api/shipping/validateCep`. O aviso de sucesso usa o aviso já adotado na loja.

Nenhuma capacidade nova exige outra base, outro serviço de pagamento ou outra forma de guardar pedido.

## 11. Justificativa da stack

A página é um passo do carrinho que já existe. Reusar a sessão, os hooks do carrinho e a rota de CEP evita um frete inventado e um segundo carrinho. Zod confere os campos antes do aviso. shadcn mantém o formulário no mesmo visual do resto da loja. Não enviar o pedido neste recorte deixa a cobrança para uma entrega seguinte, em cima do conjunto que esta página já sabe reunir.

## 12. Fases de construção

### Fase 1 — Entrar e ver o pedido

Objetivo: a pessoa certa chega na página e reconhece os itens do carrinho.

Specs:

- Spec 01 — Entrada, acesso e moldura da página
- Spec 02 — Resumo do pedido

### Fase 2 — Quem recebe e para onde vai

Objetivo: contato e endereço válidos, com cidade e UF vindos do CEP.

Specs:

- Spec 03 — Contato
- Spec 04 — Endereço e consulta de CEP

### Fase 3 — Frete, pagamento e conferência

Objetivo: escolher o frete real, informar PIX ou cartão e só então avisar que os dados foram conferidos.

Specs:

- Spec 05 — Opções de frete e totais
- Spec 06 — Pagamento e conferência

## 13. Specs funcionais detalhadas

> Cada spec deve ser autossuficiente: um agente de codificação vai ler SÓ esta spec (mais as dependências) para montar o plano técnico e implementar. Preencha todos os campos; se um não se aplica, escreva "Não se aplica" e o porquê.

### Spec 01 — Entrada, acesso e moldura da página

- **Fase:** Fase 1
- **Objetivo (o quê):** Abrir `/checkout` a partir do carrinho e mostrar a moldura da página só para quem está autenticado e tem itens.
- **Intenção (por quê):** O carrinho já promete que o frete se resolve no checkout. Sem um destino, o botão não cumpre essa promessa. A moldura deixa claro que a pessoa está num passo de pagamento, antes mesmo dos campos existirem.
- **Contexto:** O carrinho é o painel atual da loja. O botão **FINALIZAR COMPRA** existe, fica desabilitado sem itens e hoje não navega. O carrinho só lista itens de quem está autenticado; sem autenticação, pede para entrar na conta. A navegação global permanece. O desenho de referência é a faixa azul no topo do conteúdo, o miolo em duas colunas no computador e o botão verde de WhatsApp no canto inferior. Esta spec não preenche contato, endereço, frete nem pagamento: deixa essas regiões nomeadas para as specs seguintes.
- **Atores:** Cliente autenticado com itens. Visitante sem autenticação. Pessoa autenticada com carrinho vazio ou com falha ao carregar o carrinho.
- **Descrição do comportamento:** Acionar **FINALIZAR COMPRA** com itens leva a `/checkout` e fecha o carrinho. Abrir `/checkout` direto também vale.

  A navegação global da loja continua. Abaixo dela, uma faixa azul ocupa a largura e diz, exatamente, "ESTE É UM AMBIENTE 100% SEGURO". Não é link.

  No computador, o miolo tem duas colunas. A coluna esquerda reúne, de cima para baixo, as regiões Contato, Entrega, Método de envio e Pagamento. A coluna direita é o resumo do pedido e permanece visível enquanto a pessoa rola, se a altura da tela permitir. No celular, uma coluna só, nesta ordem: faixa, Contato, Entrega, resumo, Método de envio, Pagamento. O botão de finalizar fica no fim do pagamento.

  Nesta spec as quatro regiões mostram só o título. Os campos entram nas specs 03 a 06. O resumo entra na Spec 02. Até lá, a coluna direita pode dizer que o pedido aparece em seguida, sem valores inventados.

  Sem autenticação, nenhuma região de formulário aparece. A página diz para entrar na conta para finalizar a compra e oferece o caminho `/login`.

  Com autenticação e carrinho carregando, a página mostra que está buscando o carrinho e não mostra o botão de finalizar. Se a carga falha, diz que não foi possível carregar o carrinho e oferece tentar de novo, sem apagar a sessão.

  Com autenticação e carrinho vazio, diz que o carrinho está vazio e não mostra finalizar. Oferece voltar para a loja, no início.

  No canto inferior, o botão verde "Fale conosco pelo Whatsapp" abre `https://wa.me/5511970650641` em um novo contexto de navegação. Ele não fica por cima do botão de finalizar. No fim do conteúdo, o texto "Ao prosseguir, você concorda com os Termos de Serviço." aparece como frase, sem abrir outra página.

- **Entradas e saídas:** Entrada: autenticação, estado do carrinho (carregando, erro, vazio ou com itens) e o clique em **FINALIZAR COMPRA** ou o acesso direto a `/checkout`. Saída: a página com a moldura, ou o pedido para entrar, ou o estado vazio, ou o estado de erro. O WhatsApp abre a conversa do número combinado.
- **Dados/entidades envolvidos (conceitual):** Sessão autenticada ou não. Carrinho: carregando, falhou, vazio ou com itens. Nenhum dado de contato é pedido nesta spec.
- **Estados e transições:**
  - Sem autenticação: convite para `/login`.
  - Carregando o carrinho: espera, sem finalizar.
  - Erro ao carregar: mensagem e tentativa de novo.
  - Vazio: explicação, sem finalizar.
  - Com itens: moldura completa, pronta para as specs seguintes.
  - Sair de "carregando" para "com itens" revela a moldura. Sair para "vazio" revela o estado vazio.
- **Regras de negócio:** Regras 1, 2 e 16. A faixa não é link. A frase dos termos não abre página.
- **Validações:** Não se aplica aos campos. Esta spec só decide se a pessoa pode ver o miolo.
- **Fluxo do usuário (passo a passo):**
  1. Com itens no carrinho, a pessoa aciona **FINALIZAR COMPRA**.
  2. O carrinho fecha e `/checkout` abre.
  3. Ela lê a faixa de ambiente seguro e vê as regiões nomeadas.
  4. Se quiser falar com a loja, aciona o WhatsApp e a conversa abre no número 11 97065-0641.
- **Casos de borda e erros:** Acesso direto sem autenticação mostra o convite de login, não o formulário. Acesso direto com carrinho vazio mostra o estado vazio. Falha de carga não trata o carrinho como vazio: a mensagem é de erro, com nova tentativa. O botão do carrinho sem itens não navega. Recarregar `/checkout` repete a mesma decisão de acesso.
- **Impacto no existente:** O botão **FINALIZAR COMPRA** passa a navegar quando está habilitado e fecha o painel do carrinho. O restante do carrinho, a navegação global e o catálogo não mudam.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado que a pessoa autenticada tem itens, Quando aciona **FINALIZAR COMPRA**, Então o endereço passa a ser `/checkout`, o carrinho fecha e a faixa "ESTE É UM AMBIENTE 100% SEGURO" está visível.
  - Dado que o carrinho não tem itens, Quando a pessoa vê o botão, Então ele continua desabilitado e não abre `/checkout`.
  - Dado que a pessoa não está autenticada, Quando abre `/checkout`, Então vê o pedido para entrar na conta, com caminho para `/login`, e não vê os campos de compra.
  - Dado que o carrinho está vazio e a pessoa está autenticada, Quando abre `/checkout`, Então vê que o carrinho está vazio e não há botão de finalizar.
  - Dado que a carga do carrinho falha, Quando a página responde, Então a mensagem é de falha, com tentativa de novo, e não a mensagem de carrinho vazio.
  - Dado que a moldura está visível, Quando a pessoa aciona **Fale conosco pelo Whatsapp**, Então abre a conversa de `https://wa.me/5511970650641`.
  - Dado que a frase dos termos está visível, Quando a pessoa aciona o texto, Então nenhuma página de termos abre.
- **Definição de pronto:** O carrinho com itens abre `/checkout`, os quatro bloqueios de acesso se comportam como acima, a faixa e o WhatsApp estão corretos, e as regiões ficam nomeadas para as specs seguintes.
- **Dependências:** Nenhuma. O resumo visual completo depende da Spec 02, mas a página já abre sem ela.
- **Fora do escopo desta spec:** Campos de contato, endereço, frete, pagamento, quantidades e o aviso "Dados conferidos.".

### Spec 02 — Resumo do pedido

- **Fase:** Fase 1
- **Objetivo (o quê):** Mostrar no checkout os mesmos itens do carrinho e permitir alterar a quantidade sem sair da página.
- **Intenção (por quê):** A pessoa precisa reconhecer o que está comprando e corrigir uma quantidade sem voltar ao carrinho. Um resumo desligado do carrinho mostraria um pedido que a loja não tem.
- **Contexto:** O carrinho já lista cada item com imagem, nome, modelo, tamanho, preço e quantidade, e já sabe aumentar, diminuir e remover. O total do carrinho já vem dessa mesma leitura. O desenho de referência coloca esse resumo na coluna direita, com subtotal, entrega e total. Entrega e total com frete são a Spec 05. Esta spec mostra os itens, o subtotal e a entrega ainda como "A calcular". Não há preço riscado. Não há "compre junto".
- **Atores:** Cliente autenticado com pelo menos um item.
- **Descrição do comportamento:** Cada linha mostra a imagem quando existir, o nome, o modelo e o tamanho quando existirem, o preço da linha (preço unitário vezes a quantidade) e o controle de quantidade com o valor atual. Aumentar soma uma unidade naquele item. Diminuir tira uma unidade. Na última unidade, diminuir remove a linha. Enquanto aquela linha está sendo atualizada, o controle dela não aceita outro clique.

  O subtotal é o total já informado pelo carrinho, formatado em reais como no restante da loja, com o prefixo R$. Abaixo, "Entrega" fica "A calcular" até a Spec 05 ter uma opção selecionada. O total desta spec, enquanto a entrega não tem preço, é o subtotal. Não há cupom.

  Se a alteração esvazia o carrinho, a página passa ao estado vazio da Spec 01. Se a alteração falha, a linha volta ao que o carrinho confirmar e a pessoa vê o aviso de erro que o carrinho já usa.

- **Entradas e saídas:** Entrada: itens e total do carrinho; aumentar ou diminuir uma linha. Saída: linhas atualizadas, subtotal atualizado e, se a última unidade sair, o estado de carrinho vazio. A saída de uma alteração é o mesmo carrinho usado no painel.
- **Dados/entidades envolvidos (conceitual):** Item do carrinho: produto, quantidade, tamanho, modelo, nome, preço unitário e imagem. Subtotal: total do carrinho antes do frete. Entrega: ainda sem preço nesta spec.
- **Estados e transições:**
  - Com linhas: lista e subtotal visíveis, entrega "A calcular".
  - Linha em atualização: controle daquela linha indisponível.
  - Atualização concluída: quantidade e subtotal novos.
  - Atualização falha: quantidade anterior e aviso de erro do carrinho.
  - Última unidade removida e carrinho vazio: sai o resumo e entra o estado vazio.
- **Regras de negócio:** Regras 9 e 10. Sem preço riscado. Sem cupom. Sem sugestão de outros produtos.
- **Validações:** A quantidade não é digitada. Só aumenta ou diminui uma unidade por ação. Não se envia quantidade zero: a última diminuição remove o item.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa vê no resumo os itens que estavam no carrinho.
  2. Aumenta um item e vê a quantidade e o subtotal mudarem.
  3. Diminui até a última unidade e a linha some.
  4. Se era o único item, a página passa a dizer que o carrinho está vazio.
- **Casos de borda e erros:** Item sem imagem mostra o espaço da imagem vazio, sem quebrar a linha. Item sem modelo ou sem tamanho omite essa variação. Dois itens do mesmo produto com tamanho ou modelo diferente continuam linhas separadas. Falha de rede na alteração não apaga a linha localmente: prevalece o carrinho confirmado. Subtotal não é a soma feita na tela se ela divergir do total informado pelo carrinho; o total do carrinho prevalece.
- **Impacto no existente:** Alterar quantidade no checkout altera o carrinho da loja, inclusive o que o painel mostra se for aberto de novo. O painel em si não ganha campos novos.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado que o carrinho tem dois itens, Quando `/checkout` abre, Então o resumo mostra os dois, com nome, quantidade e preço da linha, e o subtotal igual ao total do carrinho.
  - Dado um item com quantidade 2, Quando a pessoa aumenta, Então a quantidade passa a 3 no checkout e no carrinho da loja.
  - Dado um item com quantidade 1, Quando a pessoa diminui, Então a linha some. Se era a única, a página mostra o carrinho vazio e não mostra finalizar.
  - Dado que a alteração falha, Quando o carrinho responde, Então a quantidade permanece a confirmada pelo carrinho e a pessoa vê o aviso de erro já usado pelo carrinho.
  - Dado que o resumo está visível e o frete ainda não foi escolhido, Quando a pessoa olha os totais, Então a entrega está "A calcular" e não aparece R$ 0,00 no lugar dela.
  - Dado um item com preço, Quando a linha é exibida, Então não há preço riscado.
- **Definição de pronto:** O resumo lista o carrinho real, quantidade altera esse carrinho, o subtotal acompanha o total do carrinho e a entrega ainda não finge um valor.
- **Dependências:** Spec 01 — a página só mostra o resumo para quem passou no acesso.
- **Fora do escopo desta spec:** Consultar CEP, listar fretes, somar o frete no total, contato, pagamento e cupom.

### Spec 03 — Contato

- **Fase:** Fase 2
- **Objetivo (o quê):** Recolher e validar e-mail, nome completo, celular e CPF de quem compra.
- **Intenção (por quê):** O pedido futuro precisa saber quem recebe e como confirmar a identidade. Conferir isso agora evita um conjunto incompleto no momento em que a pessoa acredita ter terminado.
- **Contexto:** A região Contato foi nomeada na Spec 01, abaixo da faixa de segurança. No desenho de referência há também data de nascimento; ela não entra. Os campos começam vazios: a sessão atual não entrega nome nem e-mail para preencher sozinho. Um campo válido mostra um sinal positivo, como o visto da referência. O conjunto descrito na Regra 15 só fica reunido na Spec 06; esta spec valida e guarda estes quatro campos no formulário.
- **Atores:** Cliente autenticado com itens.
- **Descrição do comportamento:** Quatro campos, nesta ordem, todos obrigatórios: E-mail, Nome completo, Celular e CPF. Cada rótulo marca a obrigatoriedade. Não há data de nascimento.

  E-mail precisa ter formato de e-mail. Nome completo precisa ter pelo menos duas palavras, feitas de letras, sem número. Celular aceita máscara enquanto a pessoa digita e, sem a máscara, precisa ter 10 ou 11 dígitos, DDD incluído. CPF aceita máscara e precisa ter 11 dígitos com os dígitos verificadores corretos. Campo vazio, incompleto ou inválido mostra a mensagem naquele campo e não ganha o sinal positivo. Campo válido ganha o sinal positivo.

  O que permanece no formulário, para o conjunto da Spec 06, é o e-mail sem espaços nas pontas, o nome sem espaços nas pontas, o celular só com dígitos e o CPF só com dígitos.

- **Entradas e saídas:** Entrada: o que a pessoa digita nos quatro campos. Saída: campos válidos com sinal positivo, ou mensagens no campo inválido. Saída de dados: e-mail, nome, telefone e CPF prontos para o conjunto de checkout.
- **Dados/entidades envolvidos (conceitual):** Contato da compra: e-mail, nome completo, celular e CPF. Não inclui data de nascimento nem senha.
- **Estados e transições:**
  - Vazio: sem sinal positivo.
  - Inválido: mensagem no campo, sem sinal positivo.
  - Válido: sinal positivo e valor guardado no formulário.
  - A pessoa corrige um inválido: a mensagem some quando o valor passa a ser válido.
- **Regras de negócio:** Regras 3 e 4. Os quatro campos começam vazios.
- **Validações:** E-mail com formato válido. Nome com pelo menos duas palavras e sem números. Celular com 10 ou 11 dígitos. CPF com 11 dígitos e dígitos verificadores válidos. Espaços nas pontas não contam. Máscara não conta como dígito.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa vê os quatro campos vazios, sem data de nascimento.
  2. Preenche cada um.
  3. O campo válido ganha o sinal positivo.
  4. O campo inválido explica o problema e não segue como se estivesse pronto.
- **Casos de borda e erros:** "Maria" sozinho não passa como nome completo. "Maria 2" não passa. CPF com números certos na quantidade, mas dígitos verificadores errados, não passa. CPF e celular colados, com ponto ou traço, são aceitos se os dígitos forem válidos. E-mail com espaço no fim é aceito depois de remover esse espaço. Colar um texto longo demais não preenche outros campos.
- **Impacto no existente:** Nenhum dado de conta é alterado. O carrinho não muda.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado que a região Contato aparece, Quando a pessoa olha os campos, Então existem e-mail, nome completo, celular e CPF, e não existe data de nascimento.
  - Dado um e-mail válido, um nome com nome e sobrenome, um celular de 11 dígitos e um CPF com dígitos verificadores corretos, Quando a pessoa sai de cada campo, Então cada um mostra o sinal positivo.
  - Dado um CPF com dígitos verificadores errados, Quando o campo é conferido, Então a mensagem fica no CPF e não há sinal positivo.
  - Dado o nome "Ana", Quando o campo é conferido, Então o nome não é aceito.
  - Dado que a página acabou de abrir, Quando a pessoa ainda não digitou, Então os quatro campos estão vazios.
- **Definição de pronto:** Os quatro campos validam como acima, o sinal positivo só aparece no válido, e a data de nascimento não existe.
- **Dependências:** Spec 01 — a região só aparece para quem pode ver o miolo.
- **Fora do escopo desta spec:** Endereço, frete, pagamento, aviso final e criação de pedido.

### Spec 04 — Endereço e consulta de CEP

- **Fase:** Fase 2
- **Objetivo (o quê):** Recolher o endereço e, a partir do CEP, mostrar cidade e UF usando a rota que a loja já tem.
- **Intenção (por quê):** O frete e o pedido futuro dependem de um CEP que exista. Mostrar a cidade confirma para a pessoa que o CEP foi entendido, sem sobrescrever a rua que ela sabe melhor do que a consulta.
- **Contexto:** A região Entrega foi nomeada na Spec 01. A rota `POST /api/shipping/validateCep` recebe `cep` e `items` e, quando aceita, devolve rua, bairro, cidade, UF, CEP, código de município e as opções de frete. Esta spec usa cidade, UF e o fato de o CEP ter sido aceito. Não copia rua nem bairro para os campos. As opções de frete ficam para a Spec 05, mas a consulta é a mesma: o resultado de frete dessa resposta deve ficar disponível para a Spec 05, sem uma segunda consulta só por causa da divisão das specs. Os itens enviados são os do carrinho atual.
- **Atores:** Cliente autenticado com itens.
- **Descrição do comportamento:** Os campos, nesta ordem, são CEP, Endereço, Número, Bairro e Complemento. CEP, endereço, número e bairro são obrigatórios. Complemento não é. Número aceita texto curto, inclusive "s/n".

  Quando o CEP fica com 8 dígitos, a página consulta a rota com esse CEP e com os itens do carrinho. Enquanto espera, cidade e UF somem e a entrega do resumo fica "A calcular". Se a pessoa mudar o CEP de novo antes da resposta, vale a consulta mais recente; a resposta antiga é ignorada.

  Sucesso: ao lado do CEP aparece "Cidade/UF", por exemplo "São Bernardo do Campo/SP". Rua, número, bairro e complemento permanecem exatamente como a pessoa deixou, mesmo que a resposta traga rua e bairro. O CEP do conjunto é o CEP confirmado pela resposta.

  CEP com formato inválido, CEP não encontrado ou outra mensagem de erro da rota: a mensagem aparece no CEP, cidade e UF somem, e não há opções de frete. Campos de rua já digitados não são apagados.

  Menos de 8 dígitos: não consulta, não mostra cidade e não trata o CEP como pronto.

  Mudar a quantidade na Spec 02, com um CEP de 8 dígitos já informado, dispara outra consulta com os itens novos. Carrinho vazio não consulta.

- **Entradas e saídas:** Entrada: CEP, rua, número, bairro, complemento e os itens do carrinho. Saída visual: cidade e UF, ou a mensagem de erro no CEP. Saída de dados: rua, número, bairro, complemento se houver, e CEP confirmado. A resposta também carrega as opções de frete para a Spec 05.
- **Dados/entidades envolvidos (conceitual):** Endereço de entrega: rua, número, bairro, complemento opcional, CEP e país Brasil. Cidade e UF são só exibição. Itens enviados na consulta: identificador do produto, quantidade, tamanho, modelo e nome quando existirem.
- **Estados e transições:**
  - CEP incompleto: sem cidade e sem consulta.
  - Consultando: sem cidade, entrega "A calcular".
  - CEP aceito: cidade e UF visíveis.
  - CEP recusado: mensagem no campo, sem cidade.
  - Itens do carrinho mudam com CEP completo: volta a "consultando" e depois ao resultado novo.
- **Regras de negócio:** Regras 5, 6, 7 e 17. País Brasil não é campo.
- **Validações:** CEP com 8 dígitos, no formato XXXXX-XXX ou XXXXXXXX, existente segundo a rota. Rua, número e bairro não podem ficar vazios depois de tirar espaços das pontas. Complemento pode ficar vazio. A página não marca o endereço como pronto se a última consulta do CEP falhou.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa digita o CEP.
  2. Com 8 dígitos, espera a cidade e a UF.
  3. Digita rua, número e bairro, e o complemento se precisar.
  4. Se o CEP não existe, corrige o CEP e a cidade passa a ser a nova.
- **Casos de borda e erros:** A rota devolve rua e bairro: os campos não mudam. A pessoa já tinha digitado a rua e troca o CEP: a rua digitada continua, a cidade muda para a nova resposta. Resposta antiga que chega depois da nova é descartada. Falha de rede mostra erro no CEP e não inventa cidade. "Items são obrigatórios" não deve ocorrer com carrinho vazio, porque a consulta nem sai; se a rota ainda assim devolver erro de item ou de produto, a mensagem aparece no CEP e não há cidade. CEP com hífen e CEP só com números disparam a mesma consulta.
- **Impacto no existente:** Nenhuma outra página passa a consultar CEP. O carrinho não ganha campo de endereço.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um CEP de 8 dígitos e itens no carrinho, Quando a rota aceita, Então cidade e UF aparecem ao lado do CEP e rua e bairro continuam como a pessoa digitou.
  - Dado que a rota devolveu uma rua, Quando a resposta chega, Então o campo Endereço não é preenchido com essa rua.
  - Dado um CEP que a rota diz não encontrado, Quando a resposta chega, Então a mensagem fica no CEP e cidade e UF não aparecem.
  - Dado um CEP com menos de 8 dígitos, Quando a pessoa ainda está digitando, Então a página não consulta a rota.
  - Dado um CEP já aceito, Quando a quantidade de um item muda, Então a página consulta de novo com os itens novos.
  - Dado que uma consulta nova já foi pedida, Quando a resposta da consulta anterior chega depois, Então cidade e UF não voltam para o CEP anterior.
- **Definição de pronto:** O endereço é digitado pela pessoa, cidade e UF só aparecem com CEP aceito, rua e bairro não são autopreenchidos, e a consulta acompanha CEP e itens.
- **Dependências:** Spec 01 — acesso. Spec 02 — os itens e o gatilho de quantidade. A Spec 05 consome as opções que esta consulta já trouxe.
- **Fora do escopo desta spec:** Desenhar a lista de fretes, somar o preço do frete, contato e pagamento.

### Spec 05 — Opções de frete e totais

- **Fase:** Fase 3
- **Objetivo (o quê):** Mostrar as opções de frete da consulta de CEP e aplicar o preço da opção marcada no resumo.
- **Intenção (por quê):** O desenho traz dois fretes fixos que a loja não pratica. O preço certo é o que a rota calcula para aquele CEP e aqueles itens. O total precisa incluir essa escolha para a pessoa não finalizar no escuro.
- **Contexto:** A Spec 04 já consulta `POST /api/shipping/validateCep`. O trecho `shipping` traz zero, uma ou duas opções. Cada opção tem identificador do serviço, transportadora, nome do serviço, preço e prazo em dias. A rota ordena a mais barata primeiro e, se o serviço mais rápido for outro, manda esse em segundo. A região "Método de envio" pede para escolher o método de entrega. O resumo da Spec 02 já tem subtotal e a entrega "A calcular".
- **Atores:** Cliente autenticado com itens e CEP consultado.
- **Descrição do comportamento:** Abaixo do endereço, o título é "Método de envio", com o texto "Escolha o seu método de entrega abaixo".

  Enquanto a consulta da Spec 04 corre, a região diz que está calculando o frete, não lista opção antiga e a entrega do resumo fica "A calcular". O botão de finalizar permanece indisponível.

  Se `shipping` vier vazio depois de um CEP aceito, a região diz que não há frete disponível para este CEP. Nada fica selecionado. Não dá para finalizar.

  Se vier uma opção, ela aparece marcada. Se vierem duas, a primeira aparece marcada e a segunda pode ser escolhida no lugar. Cada opção mostra o nome do serviço, a transportadora quando houver, o texto "tempo estimado de N dias" com o prazo devolvido, e o preço em reais. Não usar os textos "2 a 4 semanas" nem "1 a 2 semanas", nem o preço fixo R$ 19,90, a menos que a própria opção traga esse preço.

  A entrega do resumo passa a ser o preço da opção marcada. O total passa a ser subtotal mais esse preço. Trocar de opção atualiza entrega e total na hora. Se o preço for zero, a entrega mostra R$ 0,00.

  Uma consulta nova desmarca a lógica anterior: durante a espera, "A calcular"; ao voltar, se o mesmo identificador de serviço ainda estiver na lista, ele continua marcado; se não estiver, a primeira opção da lista nova fica marcada.

- **Entradas e saídas:** Entrada: a lista `shipping` da última consulta válida e a opção que a pessoa marca. Saída: opções visíveis, uma marcada, entrega e total atualizados. Saída de dados: o identificador do serviço marcado, para o conjunto da Spec 06.
- **Dados/entidades envolvidos (conceitual):** Opção de frete: identificador do serviço, transportadora, nome do serviço, preço e prazo em dias. Entrega selecionada. Total da compra antes do pagamento: subtotal do carrinho mais o preço da opção.
- **Estados e transições:**
  - Sem CEP aceito: região sem opções e entrega "A calcular".
  - Calculando: espera, sem opção selecionada, finalizar indisponível.
  - Uma ou duas opções: a primeira marcada, ou a anterior se o identificador ainda existir.
  - Nenhuma opção: mensagem de indisponível, finalizar indisponível.
  - Troca de opção: entrega e total acompanham.
- **Regras de negócio:** Regras 8, 9 e 17.
- **Validações:** Só é possível marcar uma opção que esteja na última resposta. Não é possível finalizar sem uma opção marcada. Não é possível manter marcado um serviço que a resposta nova não trouxe, salvo se o identificador veio de novo.
- **Fluxo do usuário (passo a passo):**
  1. Depois do CEP aceito, a pessoa vê uma ou duas opções.
  2. A mais barata já está marcada e o resumo mostra o preço dela.
  3. Se houver segunda opção, ela pode marcá-la e o total muda.
  4. Se não houver opção, ela lê que não há frete e não consegue finalizar.
- **Casos de borda e erros:** CEP ainda incompleto não lista frete de uma consulta anterior: a lista some junto com a cidade. Preço zero é um preço real, não o estado "A calcular". Prazo zero dia, se a rota mandar, aparece como "tempo estimado de 0 dias", sem transformar em semanas. Transportadora vazia omite a transportadora e mantém o nome do serviço. Duas consultas seguidas não misturam opções das duas respostas.
- **Impacto no existente:** O painel do carrinho continua dizendo que o frete é calculado no checkout. Ele não passa a listar estas opções.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado que a rota devolveu duas opções, Quando a lista aparece, Então a primeira está marcada, cada uma mostra nome, prazo em dias e preço, e a entrega do resumo é o preço da primeira.
  - Dado duas opções, Quando a pessoa marca a segunda, Então a entrega e o total passam a usar o preço da segunda.
  - Dado que a rota aceitou o CEP e devolveu lista vazia, Quando a região atualiza, Então aparece que não há frete para este CEP e finalizar não fica disponível.
  - Dado que uma consulta está em andamento, Quando a pessoa olha o resumo, Então a entrega está "A calcular" e as opções anteriores não continuam selecionáveis.
  - Dado um preço de frete igual a zero, Quando essa opção está marcada, Então a entrega mostra R$ 0,00.
  - Dado o desenho com prazos em semanas, Quando as opções reais aparecem, Então o prazo exibido é o número de dias da rota, não o texto fixo de semanas.
- **Definição de pronto:** O frete visível é o da rota, uma opção válida começa marcada quando existe, e subtotal, entrega e total batem com a Regra 9.
- **Dependências:** Spec 02 — subtotal e lugar da entrega. Spec 04 — a consulta e o CEP aceito.
- **Fora do escopo desta spec:** Cobrança do frete, edição do preço, frete fixo do desenho e o pagamento.

### Spec 06 — Pagamento e conferência

- **Fase:** Fase 3
- **Objetivo (o quê):** Recolher PIX ou cartão, validar o cartão sem guardá-lo e, com o restante válido, avisar que os dados foram conferidos.
- **Intenção (por quê):** A pessoa precisa escolher como pretende pagar e receber uma confirmação de que o formulário está inteiro. Guardar o cartão nesta página criaria um risco sem cobrar nada. Enviar o pedido agora anteciparia uma cobrança que este recorte não faz.
- **Contexto:** A região Pagamento foi nomeada na Spec 01. O desenho mostra cartão selecionado, com número, nome impresso, validade, CVV e parcelas, depois PIX e boleto, um botão azul **Finalizar compra** e uma caixa de salvar dados. Boleto e a caixa de salvar não entram. As parcelas do desenho são várias; aqui existe só 12x. Contato vem da Spec 03, endereço da Spec 04, frete e total da Spec 05. O aviso visual da loja é o mesmo já usado para sucesso e erro no carrinho.
- **Atores:** Cliente autenticado com itens, endereço com CEP aceito e um frete selecionado.
- **Descrição do comportamento:** O texto fixo acima das opções é "Todos os pagamentos são seguros e criptografados."

  Duas escolhas: Cartão de Crédito, marcada ao abrir, e PIX. Boleto não aparece.

  No cartão, os campos são Número do cartão, Nome impresso no cartão, validade MM/AA e CVV. O número aceita espaços na digitação e precisa passar na verificação de número de cartão, ignorando os espaços. O nome impresso precisa ter pelo menos duas palavras, sem número. A validade precisa ser um mês de 01 a 12 e um ano que, junto com o mês, não seja anterior ao mês atual. CVV precisa ter 3 ou 4 dígitos. Abaixo, um controle de parcelas mostra uma única linha, já selecionada e sem outra escolha: "12x de" o valor do total dividido por 12, em reais com centavos. Ao lado do total do resumo, a pessoa também vê esse "12x de" e o texto "ou" o total "à vista". O à vista é o total exato. O "12x" arredonda cada parcela para centavos e pode não somar exatamente o total.

  Em PIX, número, nome, validade, CVV e parcelas ficam ocultos e não são exigidos. Voltar ao cartão mostra os campos de novo; o que tinha sido digitado no cartão pode continuar nos campos, mas continua fora do conjunto.

  O botão **Finalizar compra** fica indisponível enquanto o carrinho carrega, o carrinho falhou, o carrinho está vazio, a consulta de CEP está em andamento ou não há frete selecionado. Fora isso, ele pode ser acionado mesmo com campo vazio, para a pessoa ver o que falta.

  Ao acionar, a página confere contato, endereço, CEP aceito, frete selecionado e, se for cartão, os quatro campos do cartão. Se algo falha, cada campo inválido mostra a sua mensagem e não há aviso de sucesso. Se tudo passa, aparece o aviso "Dados conferidos." A página permanece, o formulário continua preenchido e editável, e nada é enviado ao serviço de pedidos.

  O conjunto que a conferência considera pronto contém apenas: nome, e-mail, CPF, telefone, itens atuais do carrinho (identificador, quantidade, tamanho, modelo e nome quando existirem), identificador do frete marcado, forma `CREDIT_CARD` ou `PIX`, e endereço com rua, número, bairro, complemento se houver, CEP confirmado e país Brasil. Não contém número do cartão, nome impresso, validade, CVV, cidade, UF nem data de nascimento. Nenhuma mensagem de sucesso lista o cartão. Recarregar a página limpa o formulário.

- **Entradas e saídas:** Entrada: escolha PIX ou cartão; no cartão, número, nome, validade e CVV; clique em **Finalizar compra**; contato, endereço, itens e frete já presentes. Saída: mensagens nos campos, ou o aviso "Dados conferidos.". Não há saída para outro serviço. Não há mudança de endereço.
- **Dados/entidades envolvidos (conceitual):** Forma de pagamento: `CREDIT_CARD` ou `PIX`. Dados de cartão, só na tela e só enquanto a pessoa está na página: número, nome impresso, validade e CVV. Parcela única de exibição: total dividido por 12. Conjunto de checkout: o da Regra 15.
- **Estados e transições:**
  - Cartão marcado: campos do cartão visíveis.
  - PIX marcado: campos do cartão ocultos e dispensados.
  - Finalizar indisponível: consulta de frete pendente, sem frete, sem itens ou sem sessão útil.
  - Clique inválido: erros nos campos, sem aviso de sucesso.
  - Clique válido: aviso "Dados conferidos.", formulário permanece, conjunto só na página.
  - Editar depois do aviso: o aviso não vira uma tela nova; um novo clique válido pode avisar de novo.
- **Regras de negócio:** Regras 11, 12, 13, 14 e 15.
- **Validações:** Contato válido segundo a Spec 03. Endereço obrigatório preenchido e último CEP aceito, segundo a Spec 04. Frete selecionado segundo a Spec 05. No cartão: número válido pela verificação de cartão, nome impresso com pelo menos duas palavras e sem número, validade não vencida, CVV com 3 ou 4 dígitos. Em PIX, essas quatro validações não correm.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa vê o cartão já marcado e a linha de 12x do total atual.
  2. Preenche o cartão, ou muda para PIX.
  3. Aciona **Finalizar compra**.
  4. Se faltar um campo, corrige a mensagem indicada.
  5. Se tudo estiver válido, lê "Dados conferidos." e continua na mesma página.
- **Casos de borda e erros:** Cartão com dígitos que falham na verificação não passa. Validade do mês anterior não passa. Validade do mês atual passa. CVV com 2 dígitos não passa. Trocar de PIX para cartão sem preencher o cartão e finalizar mostra os erros do cartão. Trocar de cartão para PIX com cartão incompleto não cobra esses erros. Total muda porque o frete ou a quantidade mudou: a linha de 12x acompanha o total novo. Clique duplo com dados válidos não cria dois pedidos, porque nenhum pedido é criado. O aviso de sucesso não mostra número de cartão, mesmo mascarado.
- **Impacto no existente:** O carrinho não é esvaziado pela conferência. Nenhuma tela de pedido existente passa a receber esta compra. O botão do carrinho continua apenas abrindo esta página.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado que o pagamento aparece, Quando a página abre, Então cartão está marcado, PIX está disponível e boleto não aparece.
  - Dado o cartão marcado e um total de R$ 120,00, Quando a pessoa olha as parcelas, Então a única opção é 12x de R$ 10,00 e o à vista é R$ 120,00.
  - Dado PIX marcado, Quando a pessoa olha o pagamento, Então número, nome impresso, validade, CVV e parcelas não aparecem.
  - Dado contato, endereço e frete válidos e cartão inválido, Quando a pessoa finaliza, Então a mensagem fica no campo do cartão e o aviso "Dados conferidos." não aparece.
  - Dado tudo válido no cartão, Quando a pessoa finaliza, Então aparece "Dados conferidos.", o endereço da página não muda e nenhum pedido é criado.
  - Dado a conferência válida, Quando se observa o conjunto guardado na página, Então ele tem nome, e-mail, CPF, telefone, itens, frete, forma de pagamento e endereço, e não tem número do cartão, validade, CVV, cidade nem UF.
  - Dado que a consulta de frete ainda corre, Quando a pessoa olha finalizar, Então o botão está indisponível.
  - Dado um formulário já conferido, Quando a pessoa recarrega `/checkout`, Então os campos digitados não voltam sozinhos.
- **Definição de pronto:** PIX e cartão se comportam como acima, a parcela é só 12x, o cartão não entra no conjunto, o aviso só sai com tudo válido, e a página não cria pedido nem cobra.
- **Dependências:** Spec 03 — contato. Spec 04 — endereço e CEP aceito. Spec 05 — frete selecionado e total. Spec 01 — o botão só existe no miolo liberado. Spec 02 — itens do conjunto.
- **Fora do escopo desta spec:** Enviar o conjunto ao serviço de pedidos, cobrar no cartão, gerar código PIX, boleto, salvar dados para a próxima compra e página de termos.

## 14. Ordem recomendada de implementação

1. Spec 01 — Entrada, acesso e moldura da página
2. Spec 02 — Resumo do pedido
3. Spec 03 — Contato
4. Spec 04 — Endereço e consulta de CEP
5. Spec 05 — Opções de frete e totais
6. Spec 06 — Pagamento e conferência

Seguir essa ordem evita construir frete sem CEP, pagamento sem total e um botão de finalizar numa página que a pessoa ainda não consegue abrir. A Spec 05 usa a consulta feita na Spec 04; não se deve consultar o CEP uma segunda vez só para separar as duas entregas.
