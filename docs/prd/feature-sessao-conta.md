# PRD — Sessão da conta

> Tipo: PRD de feature · Data: 2026-12-12
> **Status:** Implementada
>
> <!-- Valores possíveis: "Aguardando implementação" | "Implementada". Atualize para "Implementada" quando todas as specs estiverem concluídas. -->

## 1. Visão geral

Esta feature faz a loja saber se a pessoa tem sessão de verdade, em vez de confiar num sim ou não que nasce ligado e que dá para mudar na página.

A prova é o serviço. Ao abrir a loja, uma consulta diz se o cookie de sessão vale. Se vale, a resposta traz a pessoa. Se não vale, a pessoa é visitante. A página não lê nem inventa esse cookie.

Visitante continua colocando itens no carrinho e finalizando a compra. Só pedidos e perfil exigem sessão. Perfil mostra nome, e-mail e telefone para leitura, e deixa incluir endereço e trocar o principal.

Esta feature muda uma regra do PRD de checkout: lá, comprar sem login ficava de fora. Aqui, o visitante compra. O restante daquele PRD continua valendo.

## 2. Problema que resolve

Hoje a loja trata a pessoa como logada antes de perguntar ao serviço. Quem olha a página consegue virar esse sim em não, ou o contrário. O topo pode mostrar o menu da conta para quem não tem cookie. O carrinho deixa de ser consultado quando esse sim está desligado, mesmo com o serviço aceitando visitante.

Pedidos já recebem "não autorizado" quando não há sessão, mas o topo não acompanha. O diálogo de login não envia e-mail nem senha. A página de perfil não existe, e o menu da conta aponta para caminhos diferentes dos da área da conta.

## 3. Público-alvo

Cliente da loja, no Brasil, no computador ou no celular.

Dois recortes:

- Visitante: olha a loja, mexe no carrinho e pode finalizar a compra sem entrar.
- Cliente com sessão: vê o menu da conta, os próprios pedidos e o próprio perfil.

Não é o painel administrativo da loja.

## 4. Objetivo do recorte atual

A loja pergunta ao serviço, uma vez ao abrir, se há sessão. O topo, os pedidos e o perfil usam a mesma resposta. O visitante entra pelo diálogo, com e-mail e senha. Pedidos e perfil só mostram o conteúdo da conta depois dessa resposta. No perfil, a pessoa vê os dados de leitura e administra endereços até o limite que o serviço já impõe.

## 5. Funcionalidades

**Essenciais:**

- Consultar a sessão ao abrir a loja e guardar essa resposta para o topo, os pedidos e o perfil.
- Tratar espera, sessão válida, ausência de sessão e falha de rede como quatro situações diferentes.
- Mostrar o ícone de login ou o menu da conta conforme a resposta.
- Apontar Pedidos e Perfil do menu da conta para as páginas da área da conta.
- Deixar carrinho e checkout usáveis por visitante, sem esperar a consulta de sessão.
- Enviar o login pelo diálogo que já existe, com e-mail e senha.
- Depois do login certo, consultar a sessão de novo, sem recarregar a página.
- Na página de pedidos, esperar a sessão, pedir nova tentativa se a consulta falhar, ou pedir para entrar se não houver sessão.
- Criar a página de perfil com os mesmos estados de acesso.
- No perfil logado, mostrar nome, e-mail e telefone, listar endereços, incluir endereço e trocar o principal.

**Desejáveis:**

- Nenhuma. O que não é essencial está fora do escopo.

## 6. Fora do escopo

- Botão de sair da conta.
- Cadastro e "esqueci minha senha". Os controles continuam visíveis e sem ação.
- Login por CPF ou CNPJ. O serviço só entra com e-mail e senha.
- Alterar nome, e-mail ou telefone da pessoa.
- Editar ou apagar um endereço já salvo.
- Rota nova no serviço para apagar um cookie vencido.
- Enviar o identificador da pessoa a partir do navegador para autorizar pedidos ou endereços.
- Mostrar telefone ou endereços no topo da loja.
- Colocar ícone de login ou menu da conta no topo simples da área da conta.
- Criar a página de política de envio. Ela continua pública.
- Mudar o restante do checkout (frete, pagamento, resumo), fora a retirada da trava de login.

## 7. Regras de negócio

- Regra 1: A sessão não é um sim ou não guardado na página. É a resposta da consulta `GET /api/users/userDetails`. Resposta com a pessoa significa logado. Resposta de sessão ausente significa visitante.
- Regra 2: O cookie de sessão é gravado pelo serviço no login. A página não lê esse cookie e não consegue fabricá-lo.
- Regra 3: A consulta de sessão roda uma vez ao abrir a loja. Topo, pedidos e perfil leem a mesma resposta. Um login bem-sucedido dispara a mesma consulta de novo.
- Regra 4: Enquanto a consulta não volta, a pessoa não é tratada como logada. O topo mostra o ícone de login. Pedidos e perfil mostram carregamento, não o convite para entrar e não o conteúdo da conta.
- Regra 5: Falha de rede ou erro do servidor nessa consulta não é visitante e não é logado. O topo fica no ícone de login. Pedidos e perfil mostram erro com nova tentativa.
- Regra 6: Só `/minhaConta/orders` e `/minhaConta/profile` exigem sessão. Carrinho e checkout não exigem e não esperam a consulta.
- Regra 7: Visitante que abre pedidos ou perfil permanece na página. Vê o convite para entrar e um botão que abre o diálogo de login. Não há página nova de login.
- Regra 8: O login é `POST /api/users/login`, com e-mail e senha. E-mail ou senha vazios não chamam o serviço. Credencial recusada mantém o diálogo aberto e mostra a mensagem no formulário. A consulta de sessão não roda nesse caso.
- Regra 9: Login certo fecha o diálogo. O serviço grava o cookie e junta o carrinho de visitante ao carrinho da conta. A loja então consulta a sessão de novo. O nome não vem da resposta do login.
- Regra 10: Credencial recusada e ausência de sessão são sinais diferentes. A recusa do login chega como falha com mensagem, no mesmo tipo de resposta de um login que deu certo. Ausência de sessão chega como não autorizado.
- Regra 11: Se a consulta de sessão ou a lista de pedidos da pessoa responder que não há sessão, a loja inteira passa a tratar a pessoa como visitante. O topo volta ao ícone de login. Pedidos e perfil mostram o convite para entrar.
- Regra 12: Carrinho e checkout não são o sinal de sessão. Uma resposta recusada deles não, sozinha, desloga a interface. Fica aceito um instante em que o token já venceu e o cookie ainda existe: um pedido de carrinho pode falhar até o cookie cair.
- Regra 13: A página não envia o identificador da pessoa para pedir pedidos ou endereços. O serviço reconhece a conta pelo cookie.
- Regra 14: No perfil, nome, e-mail e telefone da pessoa são só leitura. O telefone da pessoa não é o telefone do endereço.
- Regra 15: Endereço novo usa `POST /api/address/addAddress`. Campos: rua, número, cidade, estado, CEP e telefone do endereço. País é Brasil e não é campo. O primeiro endereço nasce principal. Os seguintes nascem secundários. O limite é 4. O telefone do endereço não pode repetir. CEP inválido é recusado pelo serviço.
- Regra 16: Trocar o principal usa `POST /api/address/changePrimaryAddress/:addressId`. O endereço que já é principal não oferece essa ação.
- Regra 17: Com 4 endereços, o formulário de inclusão some e a pessoa vê que o limite foi atingido.
- Regra 18: Incluir ou trocar o principal atualiza a lista sem recarregar a página. Se essa ação responder que não há sessão, a interface passa a visitante, como na Regra 11.
- Regra 19: A política de envio não exige sessão. A checagem de pedidos e perfil não vale para o restante da área da conta.
- Regra 20: Esta feature revoga, no PRD de checkout, a regra que impede o visitante de finalizar a compra. Não revoga validação, frete, pagamento nem resumo.

## 8. Fluxos principais

### Fluxo 1 — Abrir a loja

1. A pessoa abre qualquer página da loja.
2. A loja consulta a sessão.
3. Enquanto espera, o topo mostra o ícone de login.
4. Se a resposta traz a pessoa, o topo troca para o menu da conta, com o primeiro nome e o e-mail.
5. Se não há sessão, o ícone de login permanece.
6. Se a consulta falha por rede ou erro do servidor, o ícone de login permanece. Pedidos e perfil, se estiverem abertos, oferecem nova tentativa.

### Fluxo 2 — Entrar

1. A pessoa abre o diálogo pelo ícone de login ou pelo botão do convite em pedidos ou perfil.
2. Informa e-mail e senha e envia.
3. Se falta e-mail ou senha, o aviso fica no campo e o serviço não é chamado.
4. Se a credencial é recusada, o diálogo continua aberto e a mensagem fica no formulário.
5. Se o login dá certo, o diálogo fecha, o carrinho de visitante passa para a conta e a loja consulta a sessão de novo.
6. O topo mostra o menu da conta. Se a pessoa estava em pedidos ou perfil, o conteúdo da conta aparece.

### Fluxo 3 — Ver pedidos

1. A pessoa abre a página de pedidos.
2. Se a sessão ainda está em consulta, a página mostra carregamento.
3. Se não há sessão, a página mostra o convite e o botão de login.
4. Se a consulta de sessão falhou, a página mostra erro e nova tentativa.
5. Se há sessão, a página busca os pedidos dessa conta e mostra a lista que já existe, o vazio de "nenhum pedido" ou o erro de carregar a lista.
6. Se a busca dos pedidos disser que não há sessão, a página volta ao convite e o topo volta ao ícone de login.

### Fluxo 4 — Ver o perfil e o endereço

1. A pessoa abre o perfil.
2. Os estados de espera, visitante e falha da consulta são os mesmos dos pedidos.
3. Com sessão, vê nome, e-mail e telefone, sem poder editá-los.
4. Vê os endereços. O principal está marcado. Nos outros, há a ação de tornar principal.
5. Com menos de 4 endereços, preenche rua, número, cidade, estado, CEP e telefone do endereço.
6. Se o serviço aceita, o endereço entra na lista sem recarregar a página. O primeiro da conta já nasce principal.
7. Com 4 endereços, não há formulário. A pessoa vê o limite.

### Fluxo 5 — Comprar sem entrar

1. A pessoa sem sessão adiciona itens e abre o carrinho.
2. O carrinho consulta os itens sem esperar a sessão.
3. A pessoa segue para o checkout e conclui o que o PRD de checkout já descreve, sem ser mandada para o login.

## 9. Critérios de aceite

- Ao abrir a loja, a interface não trata a pessoa como logada antes da resposta da consulta de sessão.
- Com sessão válida, o topo mostra o menu da conta com o primeiro nome e o e-mail. Pedidos e Perfil desse menu abrem `/minhaConta/orders` e `/minhaConta/profile`.
- Sem sessão, o topo mostra o ícone de login. Pedidos e perfil mostram o convite para entrar, com botão que abre o diálogo.
- Falha de rede na consulta de sessão não mostra o convite de visitante nem a lista de pedidos. Mostra erro com nova tentativa.
- E-mail ou senha vazios não chamam o login. Credencial recusada deixa o diálogo aberto, com a mensagem no formulário.
- Login certo fecha o diálogo, junta o carrinho de visitante à conta e atualiza o topo e a página sem recarregar.
- Visitante usa carrinho e checkout. A página de checkout não pede login por falta de sessão.
- Uma resposta de sessão ausente na consulta de sessão ou nos pedidos da conta faz o topo e as duas páginas passarem a visitante juntas.
- No perfil, nome, e-mail e telefone não são editáveis. Dá para incluir endereço até 4 e trocar o principal. Não dá para editar nem apagar um endereço.
- País não é pedido no formulário. CEP inválido, telefone de endereço repetido e campo obrigatório vazio aparecem no formulário.
- A página não envia o identificador da pessoa para autorizar pedidos ou endereços.

## 10. Stack

A loja já usa Next.js, React, TypeScript e Tailwind. Formulários seguem o padrão já exigido no projeto, com validação no cliente antes de chamar o serviço, e o visual dos componentes já adotados. O aviso de erro de lista que a página de pedidos já tem serve de referência para o erro com nova tentativa.

Nenhuma capacidade nova exige outra base, outro login ou outro lugar para guardar a pessoa. A sessão, o login, os pedidos da conta e os endereços usam rotas que o serviço já tem:

- `GET /api/users/userDetails`
- `POST /api/users/login`
- `POST /api/orders/user-orders`
- `POST /api/address/addAddress`
- `POST /api/address/changePrimaryAddress/:addressId`

## 11. Justificativa da stack

A conta, o carrinho de visitante e o checkout já existem. Esta feature só passa a acreditar na resposta do serviço e liga o diálogo de login, que hoje não envia. Reusar essas rotas evita um segundo tipo de sessão e um identificador enviado pelo navegador. O PRD de checkout permanece para o conteúdo da compra. Só a trava de login daquele documento sai, porque o serviço já aceita visitante no carrinho e no pedido.

## 12. Fases de construção

### Fase 1 — Saber se há sessão

Objetivo: a loja deixa de nascer como logada e passa a usar uma única resposta do serviço.

Specs:

- Spec 01 — Consulta de sessão ao abrir a loja
- Spec 02 — Topo da loja conforme a sessão

### Fase 2 — Visitante compra

Objetivo: carrinho e checkout deixam de depender da sessão.

Specs:

- Spec 03 — Carrinho e checkout sem sessão

### Fase 3 — Entrar na conta

Objetivo: o diálogo passa a entrar de verdade e a sessão é consultada de novo.

Specs:

- Spec 04 — Entrar com e-mail e senha

### Fase 4 — Pedidos e perfil

Objetivo: as duas páginas da conta respeitam a mesma sessão, e o perfil mostra a pessoa e os endereços.

Specs:

- Spec 05 — Acesso à página de pedidos
- Spec 06 — Perfil em leitura
- Spec 07 — Endereços no perfil

## 13. Specs funcionais detalhadas

> Cada spec deve ser autossuficiente: um agente de codificação vai ler SÓ esta spec (mais as dependências) para montar o plano técnico e implementar. Preencha todos os campos; se um não se aplica, escreva "Não se aplica" e o porquê.

### Spec 01 — Consulta de sessão ao abrir a loja

- **Fase:** Fase 1 — Saber se há sessão
- **Objetivo (o quê):** Ao abrir a loja, uma consulta ao serviço define se há sessão, e essa mesma resposta fica disponível para o topo, os pedidos e o perfil.
- **Intenção (por quê):** Um sim ou não local nasce ligado e pode ser alterado na página. Ele não prova que o cookie existe. A consulta é a prova. Sem uma resposta única, o topo e os pedidos podem discordar.
- **Contexto:** A loja já chama o serviço com o cookie de sessão. A consulta `GET /api/users/userDetails` passa pelo controle que exige esse cookie. Sem cookie, ou com cookie que não vale, a resposta é não autorizado. Com cookie válido, a resposta traz sucesso, o nome, o e-mail, o telefone da pessoa e a lista de endereços. Não traz um identificador para a página usar. O diálogo de login e as páginas de pedidos e perfil consomem o resultado, mas o envio da senha e o desenho dessas páginas são outras specs.
- **Atores:** Qualquer pessoa que abre a loja, visitante ou com sessão.
- **Descrição do comportamento:** No carregamento da loja, a interface pede `GET /api/users/userDetails`. O resultado fica compartilhado. Ninguém mais inventa um sim ou não de login por conta própria. A resposta com a pessoa significa logado e carrega nome, e-mail, telefone e endereços. A resposta não autorizado significa visitante e não carrega pessoa. Falha de rede, tempo esgotado ou erro do servidor significam falha da consulta, um quarto estado. Uma nova tentativa repete a mesma consulta. Quando o login der certo, na Spec 04, esta mesma consulta roda de novo e substitui o resultado. Quando a lista de pedidos, ou uma ação de endereço, responder não autorizado, o resultado compartilhado passa a visitante.
- **Entradas e saídas:** Entrada: o cookie que o navegador já envia, se existir. A página não monta esse cookie. Saída: um dos quatro estados — consultando, logado com os dados da pessoa e os endereços, visitante, ou falha. Nome, e-mail e telefone vêm de `userInfo`. Os endereços vêm junto. O identificador da pessoa não é uma saída usada pela página.
- **Dados/entidades envolvidos (conceitual):** Sessão da loja: estado da consulta e, se logado, pessoa (nome, e-mail, telefone) e endereços (rua, número, cidade, estado, CEP, país, telefone do endereço, se é o principal). Visitante não tem pessoa nem endereços.
- **Estados e transições:** Começa em consultando. Consultando mais resposta com a pessoa vai para logado. Consultando mais não autorizado vai para visitante. Consultando mais falha de rede ou erro do servidor vai para falha. Nova tentativa volta para consultando. Login certo, depois desta spec existir junto com a Spec 04, volta para consultando e em seguida para logado ou para falha. Não autorizado vindo dos pedidos da conta ou de uma ação de endereço leva a visitante, mesmo que o estado anterior fosse logado.
- **Regras de negócio:** Regras 1, 2, 3, 4, 5, 11, 13 e 18.
- **Validações:** A página só trata como logado uma resposta de sucesso que traga os dados da pessoa. Não autorizado não é sucesso. Falha de rede não é não autorizado. Ausência de nome ou e-mail numa resposta de sucesso não deve ser tratada como sessão válida: a consulta fica em falha, com nova tentativa.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa abre a loja.
  2. A consulta começa. Ainda não há menu da conta nem conteúdo de pedidos.
  3. A resposta chega e o estado compartilhado muda para logado, visitante ou falha.
  4. Se estiver em falha, a pessoa pode pedir nova tentativa nas páginas de pedidos e perfil.
- **Casos de borda e erros:** Cookie ausente: visitante. Cookie vencido ou pessoa inexistente: visitante. Rede caiu: falha, não visitante. Serviço respondeu erro interno: falha, não visitante. Resposta de sucesso sem os dados da pessoa: falha. A pessoa altera um sim ou não na página: isso não cria sessão e não é a fonte desta consulta.
- **Impacto no existente:** O comportamento atual de nascer como logado deixa de existir. Carrinho e checkout não passam a esperar esta consulta; isso é a Spec 03. O topo ainda não muda de ícone nesta spec isolada se a Spec 02 não estiver feita, mas o estado já precisa existir para ela ler.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado que a loja acabou de abrir, Quando a consulta ainda não voltou, Então a pessoa não é tratada como logada.
  - Dado um cookie de sessão válido, Quando a consulta volta, Então o estado é logado e inclui nome, e-mail, telefone e endereços.
  - Dado que não há cookie válido, Quando a consulta volta não autorizado, Então o estado é visitante.
  - Dado que a rede falhou, Quando a consulta não completa, Então o estado é falha, e não visitante.
  - Dado o estado de falha, Quando a pessoa pede nova tentativa, Então a mesma consulta roda outra vez.
  - Dado estado logado, Quando os pedidos da conta respondem não autorizado, Então o estado passa a visitante.
- **Definição de pronto:** Dá para distinguir consultando, logado, visitante e falha a partir da consulta real, e uma resposta não autorizado posterior derruba o estado logado. Nenhum sim ou não local inicia como logado.
- **Dependências:** Nenhuma. As specs seguintes leem este estado.
- **Fora do escopo desta spec:** Desenho do topo, envio do login, lista de pedidos, formulário de endereço e a retirada da trava de checkout.

### Spec 02 — Topo da loja conforme a sessão

- **Fase:** Fase 1 — Saber se há sessão
- **Objetivo (o quê):** O topo da loja mostra o ícone de login ou o menu da conta de acordo com a sessão, e os links de Pedidos e Perfil abrem as páginas certas.
- **Intenção (por quê):** O topo é o primeiro lugar em que um sim ou não falso aparece. A pessoa precisa ver a conta certa, ou o caminho para entrar, sem um menu de conta para quem não tem sessão.
- **Contexto:** O topo da loja já tem ícone de pessoa, diálogo de login e menu da conta. O menu hoje cumprimenta pelo nome e mostra o e-mail quando existem, e lista Pedidos, Perfil e Política de Envio. Os links de Pedidos e Perfil não batem com as páginas da área da conta. O topo simples da área da conta, com a marca ALPHA, não entra aqui. O estado vem da Spec 01.
- **Atores:** Visitante e cliente com sessão, nas páginas que usam o topo da loja.
- **Descrição do comportamento:** Enquanto a Spec 01 está em consultando ou em falha, o topo mostra o ícone de login, não o menu da conta. Em visitante, o ícone de login abre o diálogo que já existe. Em logado, o ícone abre o menu da conta. O cumprimento usa o primeiro nome. Sem nome utilizável, o cumprimento é "Olá". O e-mail aparece quando a sessão o trouxer. Pedidos aponta para `/minhaConta/orders`. Perfil aponta para `/minhaConta/profile`. Política de Envio continua um link público e esta spec não cria essa página. Quando a Spec 01 passar de logado para visitante, o menu some e volta o ícone de login.
- **Entradas e saídas:** Entrada: o estado da Spec 01 e, se logado, nome e e-mail. Saída: ícone de login ou menu da conta. Telefone e endereços não aparecem no topo.
- **Dados/entidades envolvidos (conceitual):** Pessoa: primeiro nome e e-mail, só para o cumprimento. Links do menu: pedidos, perfil e política de envio.
- **Estados e transições:** Consultando e falha mostram o ícone de login. Visitante mostra o ícone de login. Logado mostra o menu. A troca segue a Spec 01, inclusive depois do login e depois de um não autorizado.
- **Regras de negócio:** Regras 3, 4, 5 e 11. O topo da área da conta não ganha este ícone.
- **Validações:** Não se aplica ao envio de dados. O topo não oferece menu da conta sem estado logado.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa vê o ícone de login enquanto a sessão é consultada.
  2. Se a consulta confirma a sessão, o próximo clique no ícone abre o menu, com cumprimento e e-mail.
  3. Ela escolhe Pedidos ou Perfil e cai nas páginas da área da conta.
  4. Se não há sessão, o clique no ícone abre o diálogo de login.
- **Casos de borda e erros:** Nome vazio ou só espaços: cumprimento "Olá". E-mail ausente: o menu não inventa e-mail; o cumprimento continua. Falha da consulta: ícone de login, sem menu. A pessoa está na área da conta: esse topo simples não muda.
- **Impacto no existente:** Os destinos de Pedidos e Perfil no menu da conta mudam para as páginas da área da conta. O diálogo em si não passa a enviar senha nesta spec; isso é a Spec 04.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado que a sessão está em consulta, Quando a pessoa olha o topo da loja, Então vê o ícone de login e não o menu da conta.
  - Dado estado logado com nome "Ana Souza" e um e-mail, Quando abre o menu, Então vê "Olá, Ana" e esse e-mail.
  - Dado estado logado, Quando escolhe Pedidos, Então abre `/minhaConta/orders`. Quando escolhe Perfil, Então abre `/minhaConta/profile`.
  - Dado estado visitante ou falha, Quando clica no ícone, Então abre o diálogo de login e não o menu da conta.
  - Dado que a sessão cai de logado para visitante, Quando o topo atualiza, Então o menu da conta sai e fica o ícone de login.
- **Definição de pronto:** O topo da loja acompanha os quatro estados e os dois links da conta estão corretos. O topo da área da conta permanece sem ícone de sessão.
- **Dependências:** Spec 01 — o estado compartilhado e o nome e o e-mail.
- **Fora do escopo desta spec:** Enviar o formulário de login, pedidos, perfil, política de envio e o ícone do carrinho.

### Spec 03 — Carrinho e checkout sem sessão

- **Fase:** Fase 2 — Visitante compra
- **Objetivo (o quê):** Visitante consulta o carrinho, altera itens e abre o checkout sem sessão e sem esperar a consulta da Spec 01.
- **Intenção (por quê):** O serviço já aceita visitante no carrinho e na compra. A loja hoje esconde o carrinho quando o sim ou não local está desligado, e o PRD de checkout manda pedir login. Isso impede a compra que o serviço permite.
- **Contexto:** O carrinho e o checkout já existem. O checkout hoje pode pedir para entrar quando não há o sim ou não local. O PRD de checkout, na regra de acesso, diz que só pessoa autenticada finaliza. Esta spec revoga só essa trava. Frete, pagamento, resumo e validação daquele PRD continuam. O login, quando acontecer, já junta o carrinho de visitante à conta no serviço; esta spec não desenha essa junção.
- **Atores:** Visitante. Cliente com sessão continua usando o mesmo carrinho.
- **Descrição do comportamento:** A leitura e as mudanças do carrinho acontecem esteja a Spec 01 em consultando, visitante, logado ou falha. O checkout abre para visitante e não substitui o formulário por um pedido de login. Uma resposta recusada do carrinho ou do checkout não muda o estado da Spec 01. Se o cookie de sessão existir e já não valer, um pedido de carrinho pode falhar; a pessoa não ganha, nesta spec, uma rota nova para apagar esse cookie.
- **Entradas e saídas:** Entrada: ações de carrinho e a abertura do checkout, com ou sem sessão. Saída: o carrinho e o checkout que já existem, disponíveis para visitante. Esta spec não produz um estado novo de sessão.
- **Dados/entidades envolvidos (conceitual):** Carrinho de visitante e carrinho da conta, como o serviço já separa. Nenhum dado novo de pessoa.
- **Estados e transições:** Não se aplica à sessão. O carrinho não espera os estados da Spec 01. A trava de "entre para finalizar" do checkout deixa de existir.
- **Regras de negócio:** Regras 6, 12 e 20.
- **Validações:** As validações de checkout já definidas no PRD de checkout. Esta spec não acrescenta validação de login.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa sem sessão adiciona um item.
  2. Abre o carrinho e vê os itens.
  3. Segue para o checkout e vê o formulário de compra, não um convite para entrar.
- **Casos de borda e erros:** Sessão ainda em consulta: o carrinho mesmo assim é buscado. Falha da consulta de sessão: o carrinho continua disponível. Carrinho vazio: o vazio que o checkout já tem, não um pedido de login. Cookie vencido ainda presente: a falha pontual do carrinho fica aceita, sem rota nova.
- **Impacto no existente:** Some a dependência do carrinho em relação ao sim ou não local. Some, no checkout, o bloqueio por falta de sessão descrito no PRD de checkout. O resto daquela página permanece.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado um visitante, Quando adiciona um item, Então o carrinho é consultado e o item aparece.
  - Dado que a sessão ainda está em consulta, Quando a pessoa abre o carrinho, Então a consulta do carrinho não fica esperando a sessão.
  - Dado um visitante com itens, Quando abre o checkout, Então vê o fluxo de compra e não um pedido para entrar.
  - Dado um erro do carrinho, Quando a resposta chega, Então o estado da Spec 01 não muda por causa desse erro.
- **Definição de pronto:** Visitante completa o caminho até o checkout sem sessão, e a sessão compartilhada não é derivada do carrinho.
- **Dependências:** Spec 01 — para não confundir a falha do carrinho com o estado de sessão. O conteúdo do checkout depende do PRD de checkout, exceto a trava de login.
- **Fora do escopo desta spec:** Junção do carrinho no login, pedidos, perfil e qualquer mudança de frete ou pagamento.

### Spec 04 — Entrar com e-mail e senha

- **Fase:** Fase 3 — Entrar na conta
- **Objetivo (o quê):** O diálogo de login envia e-mail e senha. Se o serviço aceita, a sessão é consultada de novo e a interface atualiza sem recarregar a página.
- **Intenção (por quê):** O diálogo já está no topo e será o botão das páginas de pedidos e perfil. Hoje ele não envia nada, então o convite para entrar não tem destino.
- **Contexto:** O diálogo já tem e-mail, senha, o botão de entrar, o atalho de cadastro e o atalho de senha esquecida. O serviço entra por `POST /api/users/login` só com e-mail e senha. Credencial recusada volta como falha com mensagem, no mesmo tipo de resposta de um login certo, não como não autorizado. Login certo grava o cookie e junta o carrinho de visitante à conta. A resposta de login não traz nome nem e-mail. Cadastro e senha esquecida continuam sem ação. O estado vem da Spec 01.
- **Atores:** Visitante que escolhe entrar pelo ícone ou, quando as specs 05 e 06 existirem, pelo botão do convite.
- **Descrição do comportamento:** O rótulo do primeiro campo passa a ser e-mail, não e-mail, CPF ou CNPJ. Os dois campos são obrigatórios. Se um estiver vazio, o aviso fica no campo e o serviço não é chamado. No envio válido, o diálogo espera a resposta. Credencial recusada mantém o diálogo aberto, mostra a mensagem do serviço no formulário e não consulta a sessão. Login certo fecha o diálogo, a Spec 01 consulta de novo, e o topo e a página aberta passam a usar o novo estado. O carrinho passa a ser o da conta, já com os itens de visitante que o serviço juntou, sem uma tela extra de junção. Cadastro e "esqueci minha senha" não disparam ação.
- **Entradas e saídas:** Entrada: e-mail e senha digitados. Saída de recusa: diálogo aberto e mensagem no formulário. Saída de sucesso: diálogo fechado e uma nova consulta da Spec 01. A página não recebe a pessoa na resposta do login.
- **Dados/entidades envolvidos (conceitual):** Credencial: e-mail e senha. Sessão resultante: a pessoa da Spec 01. Carrinho: o de visitante deixa de ser o carrinho ativo quando o serviço conclui a junção.
- **Estados e transições:** Ocioso, enviando, recusado, sucesso. Recusado volta ao formulário. Sucesso dispara consultando na Spec 01. Fechar o diálogo no meio do envio não conta como sucesso.
- **Regras de negócio:** Regras 8, 9 e 10.
- **Validações:** E-mail obrigatório. Senha obrigatória. Os dois precisam estar preenchidos antes do envio. Não há regra extra de tamanho de senha nesta feature, porque o serviço não pede. CPF e CNPJ não são aceitos como identificador: o campo é e-mail.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa abre o diálogo.
  2. Preenche e-mail e senha e envia.
  3. Se faltou algo, corrige o campo sem ter chamado o serviço.
  4. Se a credencial está errada, lê a mensagem e tenta de novo no mesmo diálogo.
  5. Se está certa, o diálogo fecha e ela vê o menu da conta quando a nova consulta termina.
- **Casos de borda e erros:** E-mail ou senha só com espaços: tratar como vazio. Serviço indisponível no login: o diálogo permanece aberto com uma mensagem de falha no formulário, e a sessão não vira logada. Login certo seguido de falha na nova consulta de sessão: o diálogo já fechou e a Spec 01 fica em falha, não em logado. Não inventar o nome a partir do e-mail digitado.
- **Impacto no existente:** O diálogo deixa de apenas cancelar o envio. O rótulo do identificador muda para e-mail. Os atalhos de cadastro e senha esquecida permanecem visíveis e inertes.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado o diálogo aberto, Quando e-mail ou senha estão vazios e a pessoa envia, Então o serviço de login não é chamado e o aviso fica no campo.
  - Dado credenciais recusadas, Quando a resposta chega, Então o diálogo continua aberto, a mensagem aparece no formulário e a sessão não é consultada de novo.
  - Dado credenciais aceitas, Quando a resposta chega, Então o diálogo fecha e a consulta de sessão roda outra vez.
  - Dado um carrinho de visitante e um login certo, Quando a nova sessão termina como logada, Então o carrinho da conta inclui o que o serviço juntou, sem uma tela de junção.
  - Dado o atalho de cadastro ou de senha esquecida, Quando a pessoa clica, Então nada é enviado.
- **Definição de pronto:** Dá para entrar com e-mail e senha reais, ver o erro sem fechar o diálogo e ver o topo atualizar depois do sucesso, sem recarregar a página.
- **Dependências:** Spec 01 — a consulta repetida depois do sucesso e o estado que o topo já sabe ler. Spec 02 — o ícone que abre o diálogo no topo.
- **Fora do escopo desta spec:** Cadastro, recuperação de senha, sair da conta, pedidos e endereços.

### Spec 05 — Acesso à página de pedidos

- **Fase:** Fase 4 — Pedidos e perfil
- **Objetivo (o quê):** A página de pedidos só mostra a lista de quem tem sessão, e o visitante entra por um botão no próprio convite.
- **Intenção (por quê):** Pedidos são da conta. Mostrar a lista antes da consulta, ou tratar falha de rede como "entre na sua conta", mente para quem está logado ou esconde um erro.
- **Contexto:** A página de pedidos já lista os pedidos da conta, com carregamento da lista, vazio de nenhum pedido, erro ao carregar e a ação de comprar de novo. Ela já trata não autorizado como convite para entrar, sem botão que abra o diálogo. O topo dessa área é o topo simples, sem ícone de login. A lista vem de `POST /api/orders/user-orders`. A página não envia o identificador da pessoa. O estado vem da Spec 01. O diálogo vem da Spec 04.
- **Atores:** Visitante e cliente com sessão que abrem `/minhaConta/orders`.
- **Descrição do comportamento:** A página lê o estado da Spec 01 antes de buscar pedidos. Em consultando, mostra carregamento da sessão, não a lista e não o convite. Em falha, mostra que não foi possível verificar a sessão e oferece nova tentativa da Spec 01. Em visitante, mostra o convite para entrar e um botão que abre o mesmo diálogo da Spec 04. Em logado, busca os pedidos sem enviar identificador e mostra o que a página já sabe mostrar: carregando a lista, lista, nenhum pedido ou erro da lista. Se essa busca responder não autorizado, o estado da Spec 01 passa a visitante e a página mostra o convite. A política de envio, no mesmo espaço da conta, não usa estes estados.
- **Entradas e saídas:** Entrada: estado da Spec 01. Saída: carregamento, erro com tentativa, convite com botão, ou a lista já existente. A busca dos pedidos só ocorre no estado logado.
- **Dados/entidades envolvidos (conceitual):** Pedidos da conta, como a página já mostra. Sessão: o estado da Spec 01, sem identificador enviado pela página.
- **Estados e transições:** Consultando a sessão, falha da sessão, visitante, buscando pedidos, lista, nenhum pedido, erro da lista. Não autorizado na busca vai para visitante. Login certo a partir do convite, quando a Spec 01 voltar logada, vai para a busca dos pedidos sem sair da página.
- **Regras de negócio:** Regras 4, 5, 6, 7, 11, 13 e 19.
- **Validações:** Não buscar pedidos fora do estado logado. Não tratar erro da lista como ausência de sessão, salvo quando a resposta for não autorizado.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa abre os pedidos.
  2. Se ainda não há resposta de sessão, espera o carregamento.
  3. Sem sessão, lê o convite e abre o diálogo pelo botão.
  4. Depois de entrar, permanece na página e vê os pedidos.
  5. Com sessão desde o início, vê a lista, o vazio ou o erro que a página já tinha.
- **Casos de borda e erros:** Falha da sessão: erro com nova tentativa, sem convite de visitante. Lista vazia com sessão: o vazio de nenhum pedido, não o convite de login. Erro ao carregar a lista, sem ser não autorizado: o erro da lista, e o topo continua no menu da conta. Não autorizado na lista: convite e topo em ícone de login. Comprar de novo continua só quando a lista está visível.
- **Impacto no existente:** O convite atual ganha o botão do diálogo. A busca deixa de depender de um sim ou não local e do identificador da pessoa. O restante do cartão de pedido permanece.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado a sessão em consulta, Quando a pessoa abre os pedidos, Então vê carregamento e não o convite nem a lista.
  - Dado estado visitante, Quando a página está aberta, Então vê o convite e um botão que abre o diálogo de login.
  - Dado estado de falha da sessão, Quando a página está aberta, Então vê erro com nova tentativa e não o convite de visitante.
  - Dado estado logado, Quando os pedidos voltam, Então a lista, o vazio ou o erro da lista aparecem como já acontecia, sem a página ter enviado o identificador da pessoa.
  - Dado estado logado, Quando a busca responde não autorizado, Então a página mostra o convite e o estado compartilhado fica visitante.
  - Dado o convite, Quando o login dá certo, Então a pessoa continua em pedidos e a lista passa a ser buscada.
- **Definição de pronto:** Os quatro resultados da sessão estão visíveis na página de pedidos, a lista só é pedida quando há sessão, e o botão do convite entra de verdade.
- **Dependências:** Spec 01 — o estado. Spec 04 — o diálogo que o botão abre e que, no sucesso, atualiza a sessão.
- **Fora do escopo desta spec:** Mudar o cartão do pedido, a política de envio e o perfil.

### Spec 06 — Perfil em leitura

- **Fase:** Fase 4 — Pedidos e perfil
- **Objetivo (o quê):** A página de perfil existe, respeita a mesma sessão dos pedidos e, com sessão, mostra nome, e-mail e telefone sem edição.
- **Intenção (por quê):** O menu e a barra da conta apontam para o perfil, e essa página não existe. Sem ela, o link que esta feature alinha não tem destino. Os dados já vêm na consulta de sessão; não é preciso outra leitura só para o nome.
- **Contexto:** Não há página de perfil. A área da conta já tem a barra com Pedidos, Perfil e Política de Envio, e o topo simples. A Spec 01 já traz nome, e-mail e telefone quando há sessão. Endereços também vêm nessa resposta, mas a lista e o formulário são a Spec 07. O diálogo é o da Spec 04.
- **Atores:** Visitante e cliente com sessão que abrem `/minhaConta/profile`.
- **Descrição do comportamento:** A página aplica os mesmos estados da Spec 05 para a sessão: carregamento, erro com nova tentativa e convite com botão que abre o diálogo. No estado logado, mostra o nome, o e-mail e o telefone da pessoa como texto, sem campos editáveis. Não há ação de salvar esses três dados. Telefone ausente não é inventado; o espaço correspondente fica vazio ou omisso, sem quebrar o nome e o e-mail. O bloco de endereços pode ainda não existir até a Spec 07, mas o restante do perfil já deve ser utilizável.
- **Entradas e saídas:** Entrada: estado da Spec 01 e, se logado, nome, e-mail e telefone. Saída: os mesmos estados de acesso dos pedidos, e os três dados em leitura.
- **Dados/entidades envolvidos (conceitual):** Pessoa: nome, e-mail e telefone. Telefone aqui é o da pessoa, não o de um endereço.
- **Estados e transições:** Iguais aos de acesso da Spec 05: consultando, falha, visitante e logado. Não há estado de "editando o nome".
- **Regras de negócio:** Regras 4, 5, 6, 7, 14 e 19.
- **Validações:** Não há formulário destes três campos. Não mostrar o bloco de dados no estado visitante, em consultando ou em falha.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa abre o perfil pelo menu ou pela barra da conta.
  2. Sem sessão, vê o convite e pode entrar pelo botão.
  3. Com sessão, lê nome, e-mail e telefone.
  4. Não encontra como alterar esses dados.
- **Casos de borda e erros:** Falha da sessão: mesma tentativa de novo dos pedidos, sem mostrar nome antigo. Sessão cai para visitante: o bloco de dados sai e entra o convite. Telefone vazio: nome e e-mail continuam. Página aberta direto, sem passar pelo topo da loja: a Spec 01 já consultou, ou consulta, e a página usa esse estado.
- **Impacto no existente:** Passa a existir a página que a barra da conta já aponta. A barra em si não ganha sessão obrigatória no item de política de envio.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado a sessão em consulta, Quando a pessoa abre o perfil, Então vê carregamento e não os dados nem o convite.
  - Dado estado visitante, Quando a página está aberta, Então vê o convite com botão que abre o diálogo de login.
  - Dado estado logado, Quando a página está aberta, Então mostra nome, e-mail e telefone sem campos de edição.
  - Dado estado de falha, Quando a pessoa pede nova tentativa, Então a consulta de sessão roda de novo e os dados só aparecem se o resultado for logado.
- **Definição de pronto:** `/minhaConta/profile` abre, segue a sessão e mostra a pessoa em leitura quando há sessão.
- **Dependências:** Spec 01 — pessoa e estado. Spec 04 — diálogo do convite. Spec 05 — o mesmo comportamento de acesso, para as duas páginas não divergirem.
- **Fora do escopo desta spec:** Endereços, editar nome, e-mail ou telefone, e sair da conta.

### Spec 07 — Endereços no perfil

- **Fase:** Fase 4 — Pedidos e perfil
- **Objetivo (o quê):** Com sessão, o perfil lista os endereços, marca o principal, deixa incluir até quatro e trocar o principal.
- **Intenção (por quê):** O serviço já guarda endereços e já limita inclusão e troca de principal. O perfil sem isso só repete nome e e-mail. Editar ou apagar um endereço não existe no serviço e não entra agora.
- **Contexto:** `GET /api/users/userDetails` já devolve os endereços na Spec 01. Incluir usa `POST /api/address/addAddress`. Trocar o principal usa `POST /api/address/changePrimaryAddress/:addressId`. O primeiro endereço da conta nasce principal. Os outros nascem secundários. O máximo é 4. O telefone do endereço não pode repetir outro endereço. O CEP é conferido pelo serviço. Não há como editar nem apagar. País é Brasil. A página de perfil em leitura é a Spec 06.
- **Atores:** Cliente com sessão, na página de perfil.
- **Descrição do comportamento:** O bloco só aparece no estado logado. A lista mostra rua, número, cidade, estado, CEP e telefone de cada endereço. O principal fica marcado. Cada endereço que não é o principal oferece tornar principal. Não há ação de editar nem de apagar. Com menos de 4, o formulário pede rua, número, cidade, estado, CEP e telefone do endereço. País não aparece e segue como Brasil. Campos obrigatórios vazios avisam no próprio campo e não chamam o serviço. Se o serviço recusar por CEP, telefone repetido, limite ou dados incompletos, a mensagem fica no formulário e a lista não muda. Se aceitar, a lista passa a incluir o endereço sem recarregar a página. No primeiro endereço da conta, ele já aparece como principal. Com 4 endereços, o formulário não é mostrado e a pessoa vê que o limite foi atingido. Tornar principal, se aceito, atualiza a marca na lista sem recarregar. Se incluir ou trocar responder não autorizado, a Spec 01 passa a visitante e o perfil mostra o convite da Spec 06.
- **Entradas e saídas:** Entrada da lista: endereços da sessão. Entrada do formulário: rua, número, cidade, estado, CEP e telefone do endereço. País Brasil é enviado sem a pessoa digitar. Saída: lista atualizada ou mensagem no formulário. O código de município, quando o serviço o descobre pelo CEP, não é pedido no formulário.
- **Dados/entidades envolvidos (conceitual):** Endereço: rua, número, cidade, estado, CEP, país, telefone e se é o principal. Limite: até 4 por conta. Telefone do endereço é diferente do telefone da pessoa.
- **Estados e transições:** Sem endereços: só o formulário. De 1 a 3: lista e formulário. 4: lista e aviso de limite, sem formulário. Enviando inclusão ou troca: a ação fica indisponível até a resposta. Sucesso atualiza a lista. Recusa mantém a lista e mostra a mensagem. Não autorizado sai do bloco e vai para o convite.
- **Regras de negócio:** Regras 15, 16, 17 e 18.
- **Validações:** Rua, número, cidade, estado, CEP e telefone do endereço são obrigatórios antes do envio. País não é validado como campo. CEP inválido, telefone repetido e limite são as mensagens do serviço, mostradas no formulário. Não oferecer tornar principal no endereço que já é o principal. Não oferecer edição nem exclusão.
- **Fluxo do usuário (passo a passo):**
  1. A pessoa logada abre o perfil e vê os endereços, ou o formulário se não houver nenhum.
  2. Preenche o endereço e envia.
  3. Se faltou campo, corrige sem chamar o serviço.
  4. Se o serviço aceita, vê o endereço na lista. O primeiro já é o principal.
  5. Nos outros, escolhe tornar principal e vê a marca mudar.
  6. No quarto endereço salvo, o formulário some.
- **Casos de borda e erros:** Lista vazia: formulário visível, sem item principal ainda. CEP inválido: mensagem no formulário, lista igual. Telefone já usado em algum endereço: mensagem no formulário, lista igual. Quinto envio não acontece pela interface, porque o formulário saiu no quarto. Troca de principal recusada: a marca anterior permanece e a mensagem aparece. Não autorizado: convite de entrar, lista some. Falha de rede na inclusão: mensagem no formulário, sessão continua logada.
- **Impacto no existente:** O perfil da Spec 06 ganha o bloco de endereços. Nenhuma outra página passa a editar endereço nesta feature.
- **Critérios de aceite (Dado/Quando/Então):**
  - Dado estado logado sem endereços, Quando o perfil abre, Então só o formulário aparece.
  - Dado o primeiro endereço aceito, Quando a lista atualiza, Então ele está marcado como principal e a página não foi recarregada.
  - Dado um endereço que não é o principal, Quando a pessoa torna esse o principal e o serviço aceita, Então a marca muda para ele e sai do anterior.
  - Dado 4 endereços, Quando o perfil abre, Então não há formulário e há aviso de limite.
  - Dado CEP inválido ou telefone de endereço repetido, Quando a pessoa envia, Então a mensagem fica no formulário e a lista não ganha item.
  - Dado campo obrigatório vazio, Quando a pessoa envia, Então o serviço não é chamado.
  - Dado inclusão ou troca que responde não autorizado, Quando a resposta chega, Então o perfil mostra o convite e o estado compartilhado fica visitante.
- **Definição de pronto:** Dá para incluir até 4 endereços, ver o principal, trocar o principal e ler os erros no formulário, sem editar nem apagar.
- **Dependências:** Spec 01 — endereços e a passagem para visitante. Spec 06 — a página e os estados em que o bloco pode aparecer.
- **Fora do escopo desta spec:** Editar endereço, apagar endereço, alterar o telefone da pessoa, usar o endereço no checkout.

## 14. Ordem recomendada de implementação

1. Spec 01 — Consulta de sessão ao abrir a loja
2. Spec 02 — Topo da loja conforme a sessão
3. Spec 03 — Carrinho e checkout sem sessão
4. Spec 04 — Entrar com e-mail e senha
5. Spec 05 — Acesso à página de pedidos
6. Spec 06 — Perfil em leitura
7. Spec 07 — Endereços no perfil

Seguir essa ordem evita mostrar menu da conta, lista de pedidos ou endereço antes de existir uma sessão única. O login precisa existir antes do botão do convite. O perfil em leitura precisa existir antes do bloco de endereços. Carrinho e checkout vêm cedo para a loja não continuar escondendo a compra do visitante enquanto o restante é feito.
