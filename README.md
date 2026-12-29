# MESA 10

Conselho de Inteligências Artificiais — reuniões e debates por voz com dez participantes de IA e um participante humano.

## Estado atual
MVP inicial: interface da sala, dez perfis de participantes, fluxo de reunião demonstrativo e estrutura preparada para integrações reais. Provedores de IA, voz, autenticação e persistência serão conectados nas próximas etapas.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- Vercel para hospedagem
- Supabase (planejado para autenticação, banco e histórico)
- Camada multimodelo (planejada; chaves somente no servidor)

## Desenvolvimento
```bash
npm install
npm run dev
```

Copie `.env.example` para `.env.local` e configure os serviços quando forem integrados.

## Segurança
Nunca coloque chaves de API no frontend, no Git ou em variáveis `NEXT_PUBLIC_*`. Não armazene tokens ou gravações sem política de acesso e consentimento adequados.

## Roadmap
1. Sala e fluxo de debate demonstrativo.
2. Configuração segura de dez provedores/modelos.
3. Integração Supabase com RLS.
4. Voz, turnos, interrupção e transcrição.
5. Pesquisa, atas, votações e auditoria de custos.
