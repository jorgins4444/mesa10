# LiveAvatar — configuração do MESA 10

A integração usa o modo **LITE** da LiveAvatar. Nesta etapa, a LiveAvatar entrega o vídeo dos avatares; os modelos de linguagem e a geração de voz ainda precisam ser conectados ao MESA 10.

## Variáveis de ambiente

Cadastre estas variáveis na Vercel em **Settings → Environment Variables**:

- `LIVEAVATAR_API_KEY`: API key criada no painel LiveAvatar. É um segredo de servidor; nunca use o prefixo `NEXT_PUBLIC_`.
- `LIVEAVATAR_SANDBOX`: defina `false` para usar os dez Avatar IDs abaixo. O Sandbox aceita apenas o avatar oficial de demonstração, não os IDs personalizados/stock do conselho.

Os nove IDs fornecidos pelo proprietário estão mapeados no servidor na ordem dos participantes. Para A Contestadora, o servidor consulta `GET /v1/avatars/public` e escolhe um avatar público disponível. Se preferir fixar um avatar específico, configure `LIVEAVATAR_CHALLENGER_AVATAR_ID` com um ID obtido no painel/API LiveAvatar. Nenhum ID de avatar stock é inventado ou presumido.

Não cole a API key em código, GitHub, mensagens ou variáveis públicas do navegador.

## Como testar

1. Confirme que `LIVEAVATAR_API_KEY` está configurada.
2. Defina `LIVEAVATAR_SANDBOX=false` nos ambientes Vercel que serão testados.
3. Publique um Preview desta branch.
4. Inicie uma reunião e clique em **Ativar as 10 transmissões**.
5. O navegador solicitará dez sessões LITE em paralelo e mostrará o estado individual de cada participante.
6. Clique em **Encerrar transmissões** para interromper todas as sessões.

## Escopo desta etapa

- A API Route `POST /api/liveavatar/session` cria cada token LITE no servidor, a partir do ID do participante.
- O Web SDK oficial `@heygen/liveavatar-web-sdk` inicia/encerra as sessões e conecta os vídeos WebRTC.
- O painel exibe dez vídeos simultâneos, com estado individual de conexão e encerramento conjunto.
- A API key principal permanece exclusivamente no servidor.
- Cada sessão LITE consome 1 crédito por minuto. O plano Free da LiveAvatar informa 10 créditos/mês, máximo de 1 sessão simultânea e máximo de 2 minutos por sessão. Planos Essential e Business informam concorrência ilimitada; confirme limites e preços no painel antes de ativar dez vídeos.

**Importante:** esta etapa conecta e exibe as dez transmissões. Para os avatares falarem com as respostas das dez IAs, ainda precisamos conectar os modelos de linguagem e o pipeline TTS do MESA 10 ao WebSocket de áudio de cada sessão. A LiveAvatar LITE exige áudio PCM 16-bit, mono, 24 kHz, codificado em Base64. A fala sincronizada ainda não está implementada nem validada. As sessões não iniciam automaticamente ao abrir a página; o usuário precisa acionar o botão.

A disponibilidade e o número de sessões simultâneas dependem do plano, permissões, créditos e limites da conta LiveAvatar. A aplicação assume uma sessão simultânea por padrão. Para uma conta com direito a dez sessões, configure `LIVEAVATAR_MAX_CONCURRENCY=10` na Vercel. Não aumente esse valor no plano Free.

## Referências

- https://docs.liveavatar.com/docs/lite-mode/overview
- https://docs.liveavatar.com/docs/lite-mode/lifecycle
- https://docs.liveavatar.com/docs/lite-mode/events
- https://docs.liveavatar.com/api-reference/sessions/create-session-token
- https://docs.liveavatar.com/api-reference/avatar/list-public-avatars
- https://github.com/heygen-com/liveavatar-web-sdk


## Motores de IA gratuitos

A MESA 10 agora consulta dinamicamente o catálogo de modelos do Kilo Gateway, um provedor incluído no catálogo de FreeLLM. A seleção filtra modelos marcados como gratuitos e com preço zero para entrada e saída; cada assento recebe um modelo disponível. Se um modelo falhar, a rota tenta `kilo-auto/free`.

- Gateway padrão: `https://api.kilo.ai/api/gateway`.
- Catálogo público: `GET /models`.
- Geração: `POST /chat/completions`.
- Não é necessária chave para as rotas gratuitas anônimas do Kilo; se possuir uma, pode cadastrá-la como `KILO_API_KEY`.
- Variáveis opcionais: `FREELLM_BASE_URL` (sobrescreve o gateway padrão) e `FREELLM_API_KEY` (chave unificada do seu gateway FreeLLM auto-hospedado).
- Se você hospedar seu próprio gateway FreeLLM/FreeLLMAPI, pode substituir o endereço com `FREELLM_BASE_URL` e informar a chave unificada em `FREELLM_API_KEY`. A URL precisa estar acessível publicamente a partir da Vercel.

O painel da reunião mostra o modelo atribuído a cada conselheiro, o estado da resposta e a transcrição. Ao iniciar a reunião, o primeiro conselheiro responde; **Próximo participante** chama o motor correspondente e inclui as falas anteriores no contexto.

**Limites e privacidade:** o pool gratuito do Kilo tem limites por IP (a documentação de catálogo consultada informa 200 requisições por hora para os modelos free), a lista muda com frequência e pode haver indisponibilidade. Alguns provedores gratuitos podem registrar prompts e usá-los para melhoria/treinamento; não envie informações pessoais ou confidenciais. O gateway não garante dez provedores distintos permanentes: a aplicação usa os modelos de texto gratuitos disponíveis e repete o fallback automático se o catálogo oferecer menos opções.

A fala em áudio dos avatares ainda é uma integração separada: os motores já podem produzir as intervenções em texto, mas o TTS/áudio PCM e a sincronização labial ainda precisam ser conectados.
