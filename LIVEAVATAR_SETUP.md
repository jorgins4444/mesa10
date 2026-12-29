# LiveAvatar — configuração do MESA 10

A integração inicial usa o modo **LITE** da LiveAvatar. Nesse modo, o MESA 10 continua responsável pelos modelos de linguagem e pela geração de voz; a LiveAvatar entrega o vídeo do avatar sincronizado com o áudio recebido.

## Variáveis de ambiente

Cadastre estas variáveis no projeto da Vercel em **Settings → Environment Variables** e faça um novo deployment:

- `LIVEAVATAR_API_KEY`: API key criada no painel LiveAvatar. É um segredo de servidor; nunca use o prefixo `NEXT_PUBLIC_`.
- `LIVEAVATAR_SANDBOX`: `true` para teste sem consumir créditos. Para produção, defina `false`.
- `LIVEAVATAR_SANDBOX`: para os dez Avatar IDs configurados, use `false`. O Sandbox aceita apenas o avatar de demonstração oficial e não aceita os IDs personalizados/stock do conselho.\n\nOs nove IDs fornecidos pelo proprietário estão mapeados no servidor, na ordem dos dez participantes. A Contestadora usa o avatar stock público **Alessandra in Black Suit (landscape)**, ID `9c59a215-4c9f-478f-9d95-edca74c7b0d0`. Não é necessário criar dez variáveis de ambiente para os IDs.

Não cole a API key em código, GitHub, mensagens ou variáveis públicas do navegador.

## Como testar

1. Configure `LIVEAVATAR_API_KEY` e mantenha `LIVEAVATAR_SANDBOX=true`.
2. Publique um Preview da branch `feature/liveavatar-integration`.
3. Inicie uma reunião e clique em **Conectar avatar LiveAvatar**.
4. Autorize a conexão de vídeo no navegador, se solicitado.
5. Clique em **Encerrar avatar** para finalizar a sessão.

## Escopo desta primeira integração

- A API Route `POST /api/liveavatar/session` cria o token LITE no servidor.
- O Web SDK oficial `@heygen/liveavatar-web-sdk` inicia/encerra a sessão e conecta o vídeo WebRTC.
- O painel exibe dez vídeos em simultâneo, com estado individual de conexão e encerramento conjunto.\n- Cada sessão usa o Avatar ID correspondente; a API key continua exclusivamente no servidor.\n- Dez sessões LITE simultâneas consomem aproximadamente 10 créditos por minuto no total.
- O token da sessão é entregue ao navegador; a API key principal permanece no servidor.

**Importante:** esta etapa conecta e exibe as dez transmissões do avatar. Para fazê-lo falar com as respostas das dez IAs, ainda precisamos conectar o pipeline TTS do MESA 10 ao WebSocket de áudio da sessão. A LiveAvatar LITE exige áudio PCM 16-bit, mono, 24 kHz, codificado em Base64; a integração de TTS/áudio será uma etapa separada. Não considerar a fala sincronizada como validada até esse teste. A abertura das dez sessões ainda depende dos limites, créditos e permissões da conta LiveAvatar; o código não inicia transmissões automaticamente ao abrir a página.

## Referências

- https://docs.liveavatar.com/docs/lite-mode/overview
- https://docs.liveavatar.com/docs/lite-mode/lifecycle
- https://docs.liveavatar.com/docs/lite-mode/events
- https://docs.liveavatar.com/api-reference/sessions/create-session-token
- https://github.com/heygen-com/liveavatar-web-sdk
