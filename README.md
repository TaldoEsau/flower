# Gift Flor

Buquês ASCII animados — arranjos florais paramétricos com dedicatória.

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Envio de e-mails pelo Amazon SES

O cron envia pela região definida em `SES_REGION`, usando o endereço verificado em `SES_FROM_EMAIL`. A identidade de e-mail precisa ser criada e verificada na mesma região do SES usada pelo app.

1. No console do Amazon SES, escolha uma região e crie uma identidade do tipo **Email address** para seu Gmail. Confirme a verificação pelo link recebido.
2. Crie credenciais AWS para o app com permissão mínima para enviar por SES. Não use credenciais da conta root.
3. Configure `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `SES_REGION` e `SES_FROM_EMAIL` no `.env.local` e nas variáveis privadas da Vercel.
4. Faça deploy depois de configurar as variáveis.

Contas novas do SES começam no sandbox: os destinatários também precisam estar verificados. Para enviar a outros destinatários, solicite produção no painel do SES. Só envie para pessoas que aceitaram receber; a solicitação de produção também exige um processo para tratar devoluções e reclamações. Este app ainda não processa esses eventos.

É possível verificar um endereço Gmail individual como identidade, mas isso não autentica o domínio `gmail.com` no DNS. Por isso, outros provedores podem colocar as mensagens em spam ou rejeitá-las. Para melhor entregabilidade, use um domínio próprio com SPF/DKIM configurados.
