# Freela Contratos — MVP (esqueleto)

Contratos, assinatura eletrônica, nota fiscal e cobrança Pix para
freelancers e MEIs, em um único fluxo. Este é o esqueleto do produto
descrito no plano de negócio: todas as telas do MVP estão navegáveis,
com **dados de exemplo (mock)** em vez de integrações reais — o objetivo
é você conseguir ver e testar o produto inteiro antes de plugar
Firebase, Asaas e autenticação de verdade.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000 — você é redirecionado para `/painel`.

Não precisa configurar nenhuma variável de ambiente para isso funcionar:
os dados (prestador, clientes, contratos, faturas) vivem em memória, em
`lib/mockStore.ts`, e resetam a cada reinício do servidor.

Se preferir não digitar comandos, dá pra clicar duas vezes em
`iniciar_local.bat` — ele instala as dependências (se precisar) e sobe o
servidor local sozinho.

## Publicar de verdade (GitHub + Vercel + Firestore)

Isto aqui é uma pasta comum de projeto — sem nada de especial preso a
nenhuma ferramenta. O caminho pensado é o mesmo que já é usado em outros
projetos: **GitHub** guarda o código, a **Vercel** publica automaticamente
a cada envio, e o **Firestore** guarda os dados de verdade (no lugar da
memória do `lib/mockStore.ts`), com um workspace isolado por pessoa que
testar.

### 1. Enviar o código para o GitHub (uma vez só)

1. Clique duas vezes em `configurar_repositorio.bat`.
2. Informe seu usuário do GitHub e o nome que o repositório vai ter (ex.:
   `mvp-freelancer`).
3. Crie um repositório **vazio** com esse mesmo nome em
   https://github.com/new (não marque "Add a README").
4. Clique duas vezes em `enviar_atualizacoes.bat` para mandar o código
   pra lá.

Depois disso, **toda vez que quiser publicar uma mudança**, é só clicar em
`enviar_atualizacoes.bat` de novo — ele pergunta uma frase curta descrevendo
o que mudou, e envia.

### 2. Conectar a Vercel

1. Em https://vercel.com/new, escolha "Import Git Repository" e selecione
   o repositório que acabou de criar.
2. Antes de clicar em "Deploy", abra "Environment Variables" e cadastre
   as mesmas variáveis do `.env.local` (ver próximo passo) — pelo menos
   `FIREBASE_SERVICE_ACCOUNT_BASE64` e `ADMIN_PASSWORD`.
3. Clique em "Deploy". A partir daí, todo `enviar_atualizacoes.bat`
   publica uma nova versão sozinho, em poucos minutos.

### 3. Criar o projeto Firebase (Firestore)

1. Acesse https://console.firebase.google.com, crie um projeto novo
   (gratuito).
2. No menu do projeto, abra **Firestore Database** → "Criar banco de
   dados" → modo produção → escolha uma região (`southamerica-east1` é a
   mais próxima do Brasil).
3. Abra **Configurações do projeto** (ícone de engrenagem) → **Contas de
   serviço** → "Gerar nova chave privada". Isso baixa um arquivo `.json`
   — guarde-o num lugar seguro, ele não vai para o GitHub.
4. Converta esse arquivo para uma única linha em base64 (instruções
   detalhadas em `lib/firebaseAdmin.ts`) e cole o resultado na variável
   `FIREBASE_SERVICE_ACCOUNT_BASE64`, tanto no seu `.env.local` (copie de
   `.env.example`) quanto nas variáveis de ambiente do projeto na Vercel.
5. Defina também `ADMIN_PASSWORD` — a senha do painel `/admin`. É lá que
   você cria convites nomeados e de uso único; cada convite é o código
   que a pessoa digita em `/entrar` para criar o próprio workspace de
   testes, isolado dos demais.

> `lib/mockStore.ts` já sabe falar com o Firestore de verdade: assim que
> `FIREBASE_SERVICE_ACCOUNT_BASE64` estiver configurada, cada código de
> convite usado em `/entrar` cria um workspace novo e vazio (clientes,
> contratos, faturas, agenda e orçamentos isolados). **Sem** essa
> variável configurada, nada muda — o app continua servindo o único
> workspace de demonstração em memória, como sempre funcionou, sem
> precisar de `/entrar` nem de código nenhum. Ou seja: dá pra publicar na
> Vercel e continuar testando sozinho no modo memória, e só ligar o
> Firestore (e convidar outras pessoas) quando quiser.
>
> Na primeira busca que varre todos os workspaces (usada pelos links
> públicos de assinatura e de orçamento), o Firestore pode pedir para
> criar um índice — ele mesmo mostra um link pronto pra isso no erro, ver
> nota em `lib/firebaseAdmin.ts`.

## O que já dá pra testar

- **Painel** (`/painel`) — resumo de contratos ativos, propostas em aberto,
  pendências e valor a receber.
- **Propostas** (`/propostas`) — crie uma proposta respondendo um
  questionário curto (`/propostas/novo`), digitando ou por voz (botão 🎤,
  usa o reconhecimento de fala do navegador — funciona no Chrome/Edge).
  Copie o link e abra em outra aba para simular o cliente aceitando ou
  recusando (`/proposta/[token]`). Se aceitar, um contrato é gerado
  automaticamente com os mesmos dados, já pronto para assinatura.
- **Contratos** (`/contratos`) — lista, criação a partir de um dos 5 modelos
  (`lib/contractTemplates.ts`) ou via questionário, e página de detalhe com
  as ações do fluxo: enviar para assinatura → copiar link → (cliente
  assina) → concluir contrato.
  - Ao concluir, você escolhe **como recebeu o pagamento** — via Pix pela
    plataforma (Asaas) ou "já recebi por fora" (quitação direta, sem
    cobrança nenhuma) — e, **independentemente disso**, se quer ou não
    emitir nota fiscal para aquele serviço. Cobre o caso de quem não quer
    usar a Asaas nem emitir NF para um serviço específico.
- **Assinatura eletrônica** (`/assinar/[token]`) — a página pública que o
  *cliente do freelancer* abre para assinar. Sem login, sem menu — é o que
  ele realmente veria. Pegue o link em um contrato com status "Aguardando
  assinatura" (botão "Copiar link de assinatura").
- **Clientes** (`/clientes`) — cadastro simples.
- **Faturas** (`/faturas`) — lista de cobranças/quitações simuladas, geradas
  automaticamente quando um contrato é concluído, com a forma de
  recebimento e se houve nota fiscal.
- **Configurações** (`/configuracoes`) — dados do prestador e status da
  integração com o Asaas (ainda desconectada, de propósito). Quando o
  Firestore está configurado, também mostra o botão "Sair deste
  workspace".
- **Entrar com convite** (`/entrar`) — só relevante com o Firestore
  configurado: cada convite criado no /admin gera um workspace novo e
  vazio para quem testar, isolado dos demais.

## Como o código está organizado

```
app/
  (app)/            → páginas com o menu lateral (painel, propostas, contratos, clientes, faturas, configurações)
  (auth)/           → login e cadastro (mock, sem autenticação real ainda)
  entrar/           → página PÚBLICA de entrada por código de convite (cria workspace novo no Firestore)
  assinar/[token]/  → página PÚBLICA de assinatura (sem menu, sem login)
  proposta/[token]/ → página PÚBLICA de aceite/recusa de proposta (sem menu, sem login)
lib/
  types.ts                 → os "modelos de dados" do produto
  mockStore.ts              → ÚNICO lugar que sabe onde os dados moram (memória OU Firestore,
                               dependendo se FIREBASE_SERVICE_ACCOUNT_BASE64 está configurada)
  tenant.ts                    → cookie de workspace + validação do código de convite
  contractTemplates.ts      → os 5 modelos de contrato (rascunho, revisar com o Rodrigo)
  renderContract.ts         → junta modelo + dados do formulário = texto final do contrato
  useReconhecimentoVoz.ts    → hook do botão de "responder por voz" (Web Speech API)
  speechRecognition.d.ts      → tipos mínimos da Web Speech API (não vem no TypeScript padrão)
  firebase.ts                  → STUB antigo (config do SDK client-side) — ver firebaseAdmin.ts
  firebaseAdmin.ts             → inicialização REAL do Firebase Admin SDK (servidor), pronta para uso
  asaas.ts                      → STUB — onde entram as chamadas reais à API do Asaas
components/
  Shell.tsx              → menu lateral + layout das páginas autenticadas
  StatusBadge.tsx         → selos coloridos de status (contrato/fatura/proposta)
  SummaryCard.tsx         → cards do painel + helpers de formatação (moeda, data)
  CampoQuestionario.tsx   → campo de pergunta com botão de microfone opcional
```

A ideia por trás dessa organização: **as páginas nunca falam direto com
"onde os dados moram"** — elas sempre chamam funções de `lib/mockStore.ts`
(`listContratos()`, `criarContrato()` etc.), que decide sozinho se lê/
escreve em memória ou no Firestore. As páginas nunca mudam entre um modo
e outro.

## Próximos passos (nessa ordem, conforme o plano de negócio)

1. **Confirmar o CNPJ da plataforma** — ver seção 6 do plano de negócio:
   se o CNPJ do Rodrigo for de sociedade de advogados, precisa de um CNPJ
   separado para o SaaS.
2. **Abrir a conta de plataforma no Asaas** e já entrar no período de
   avaliação regulatória (até 60 dias) o quanto antes — é o item do
   cronograma que mais trava se deixado para depois.
3. **Criar o projeto no Firebase** (Firestore — ver "Publicar de verdade"
   acima) e configurar `FIREBASE_SERVICE_ACCOUNT_BASE64` + `ADMIN_PASSWORD`.
   O código já está pronto dos dois lados (`lib/firebaseAdmin.ts`,
   `lib/mockStore.ts`, `lib/tenant.ts` e a tela `/entrar`) — falta só
   criar o projeto de verdade e colar as variáveis. Autenticação
   (Firebase Authentication) continua como próximo passo separado, já que
   por enquanto o acesso é só por código de convite.
4. **Implementar `lib/asaas.ts`** de verdade: criar subconta no
   cadastro, gerar cobrança Pix e emitir NFS-e quando um contrato é
   concluído (ponto já sinalizado em
   `app/(app)/contratos/[id]/actions.ts`).
5. **Revisão jurídica dos 5 modelos de contrato** em
   `lib/contractTemplates.ts` — hoje são um rascunho funcional, não uma
   minuta pronta para produção.
6. **Deploy na Vercel**, conectado ao repositório GitHub — lembrar que o
   plano Hobby não permite uso comercial; migrar para o Pro quando o
   produto começar a cobrar assinatura (ver plano de negócio, seção 10).
7. **Ícones PWA em PNG** (192×192 e 512×512, incluindo versão
   "maskable") — hoje o `public/manifest.json` usa só um ícone SVG, que
   nem todo navegador aceita para o prompt de instalação. É rápido de
   gerar, só não foi feito aqui.
8. **Autenticação real** — `/login` e `/cadastro` hoje só redirecionam
   para `/painel`, sem checar nada. Trocar pelo Firebase Authentication
   junto do passo 3.

## Stack

Next.js (App Router, TypeScript) + Tailwind CSS v4, pensado para o stack
que o Rodrigo já usa em outros projetos: GitHub + Vercel + Firestore.
