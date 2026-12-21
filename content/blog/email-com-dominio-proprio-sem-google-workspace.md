---
title: "E-mail com domínio próprio sem Google Workspace"
slug: email-com-dominio-proprio-sem-google-workspace
date: '2026-12-15'
lang: pt
translation: custom-domain-email-without-google-workspace
excerpt: "Receber, compartilhar e enviar pelo seu domínio com o Cloudflare e o Gmail que você já usa."
canonicalUrl: https://blog.rklosowski.com/email-com-dominio-proprio-sem-google-workspace
---

Todo projeto paralelo chega naquela hora em que precisa de um e-mail.

Você compra o domínio, sobe uma landing page e aí alguém tem que responder o `contato@`. No meu caso tinha um detalhe a mais: somos dois, os dois precisavam receber tudo, e a resposta tinha que sair pelo domínio do projeto. Nada passa mais seriedade do que uma resposta vinda do Gmail pessoal do fundador.

Dava para pagar o Google Workspace, mas ele cobra por usuário, por mês, e eu só queria um endereço. Meus domínios já estavam no Cloudflare e meu Gmail já fica aberto o dia inteiro, então liguei uma coisa na outra.

Se você vive criando coisa pequena, provavelmente vai precisar disso mais de uma vez: um `suporte@` para um app, um `oi@` para uma landing page, um endereço para aquele projeto que talvez nem passe deste mês. Depois do primeiro domínio, o próximo é basicamente repetir alguns cliques.

## Fazendo o e-mail chegar

O Cloudflare tem o **Email Routing**, que é gratuito. Ative no domínio e crie uma regra:

```
contato@exemplo.com → voce@gmail.com
```

O Cloudflare manda um e-mail de confirmação para o seu Gmail, você clica uma vez e pronto: as mensagens começam a cair na caixa de entrada que você já olha.

Só tome cuidado se o domínio já tiver caixas de e-mail em outro lugar. O Email Routing assume os registros MX, e elas param de receber. Tenho outro domínio nessa situação e nem mexi nele.

## Duas pessoas, um endereço

Fui colocar a segunda pessoa na regra e descobri que cada regra só aceita um destino.

Só que ela também pode apontar para um Worker, então dá para resolver com algumas linhas de JavaScript:

```js
const DESTINATIONS = ["voce@gmail.com", "socio@gmail.com"];

export default {
  async email(message) {
    const results = await Promise.allSettled(
      DESTINATIONS.map((address) => message.forward(address)),
    );
    const failed = results.filter((r) => r.status === "rejected");
    for (const f of failed) console.error("forward failed:", String(f.reason));
    if (failed.length === DESTINATIONS.length) {
      throw new Error("no destination accepted the message");
    }
  },
};
```

Usei `allSettled` porque, se uma das caixas recusar a mensagem, a outra pessoa recebe do mesmo jeito.

Os dois endereços precisam estar confirmados no Cloudflare. Depois é só editar a regra e trocar "Send to an email" por "Send to a Worker". Isso usa a cota normal de Workers, que no plano grátis é de 100 mil execuções por dia. Não espero ficar tão popular.

![Regras de roteamento no Cloudflare: um endereço vai para o Gmail, o outro para um Worker](/blog/images/2026/12/email-routing-rules-pt.webp)

Com o e-mail passando por um Worker, encaminhar é só uma das coisas que dá para fazer. O mesmo código poderia descartar mensagens daquele remetente que você não aguenta mais, ou chamar um webhook quando alguém escrever para o `suporte@`. Eu só precisava encaminhar, então parei por aí.

## Respondendo como o projeto

Até aqui você já recebe, mas, se clicar em responder, a mensagem ainda sai pelo seu endereço pessoal.

O Gmail consegue enviar por outro endereço, desde que você dê a ele um servidor SMTP. O Cloudflare tem um, no **Email Sending**:

1. Habilite o domínio no Email Sending. O Cloudflare mostra os registros de DNS antes de adicionar.

   ![Um domínio habilitado no Cloudflare Email Sending](/blog/images/2026/12/email-sending-domain-pt.webp)
2. Crie um token de API com uma permissão só, **Email Sending: Edit**. Ele vai ser a senha, então guarde em um lugar seguro.

   ![Permissão Email Sending do token, só com Edit marcado](/blog/images/2026/12/email-token-permission.webp)
3. Abra o Gmail no computador e vá em Configurações → Contas e importação → Enviar e-mail como → Adicionar outro endereço de e-mail.

   ![Janela do Gmail com o nome e o novo endereço de e-mail](/blog/images/2026/12/gmail-add-address-pt.webp)

Na tela seguinte, o Gmail pede o servidor. Preencha assim:

| Campo | Valor |
|---|---|
| Servidor SMTP | `smtp.mx.cloudflare.net` |
| Porta | `465` |
| Segurança | SSL |
| Usuário | `api_token` |
| Senha | o token que você criou |

![Formulário SMTP do Gmail com o servidor do Cloudflare, porta 465 e SSL](/blog/images/2026/12/gmail-smtp-pt.webp)

Duas coisas aí parecem erro, mas não são. O usuário é literalmente `api_token`, para todo mundo. E é SSL mesmo, ainda que TLS pareça mais moderno: o que o Gmail chama de "TLS" é STARTTLS na porta 587, que o Cloudflare não aceita.

O Gmail então manda um código para o endereço novo, para confirmar que ele é seu. O código chega pelo roteamento que você acabou de montar, o que já serve de teste. Depois disso, dá para escolher o endereço no campo **De**.

Aproveite que está nessa tela e marque a opção de responder pelo mesmo endereço em que a mensagem foi recebida. Senão você vai esquecer de trocar. Eu esqueceria.

![Configurações do Gmail com o novo endereço e a opção de responder pelo mesmo endereço](/blog/images/2026/12/gmail-send-as-pt.webp)

## Antes de copiar

**Enviar não é de graça.** Para mandar e-mail para qualquer pessoa, você precisa do plano pago de Workers, a partir de US$ 5 por mês. No plano grátis, só dá para enviar a endereços que você verificou. A parte boa para quem tem vários projetos é que os US$ 5 valem para a conta inteira, com 3 mil e-mails por mês.

**Também tem um limite diário.** O meu é de 200 e-mails, somando todos os domínios e o que meus apps enviam. Para responder gente, sobra. Só não conte com isso para a newsletter de lançamento.

**O token vale para todos os domínios habilitados na conta.** Se vocês são dois, crie um para cada. Assim dá para revogar um sem quebrar o outro, e ninguém precisa colar senha no WhatsApp.

**Olhe o registro DMARC antes de aceitar.** O Cloudflare sugeriu `p=reject` no meu, o que pede aos outros servidores que recusem e-mails do seu domínio que falhem na autenticação. Se outro serviço já envia por esse domínio, resolva isso antes, ou esses e-mails podem começar a sumir.

**Pense bem em quem está na lista.** Quem recebe o `contato@` também consegue redefinir a senha de qualquer conta criada com ele.

Você também não ganha caixa compartilhada nem agenda, e não dá para ver se a outra pessoa já respondeu. Ainda sobra o bom e velho "você respondeu aquele?". Quando isso começar a incomodar, provavelmente é hora de pagar o Workspace.

Até lá, para um projeto pequeno que só precisa parecer ele mesmo ao responder um e-mail, é suficiente. E, quando o próximo projeto precisar de um `contato@`, já está tudo pronto.
