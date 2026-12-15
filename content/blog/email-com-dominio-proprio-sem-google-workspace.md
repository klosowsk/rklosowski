---
title: "E-mail com domínio próprio sem Google Workspace"
slug: email-com-dominio-proprio-sem-google-workspace
date: '2026-12-15'
lang: pt
excerpt: "Receber, compartilhar e enviar pelo seu domínio com o Cloudflare e o Gmail que você já usa."
canonicalUrl: https://blog.rklosowski.com/email-com-dominio-proprio-sem-google-workspace/
---

Eu precisava de um `contato@` para um projeto paralelo. Duas pessoas deveriam receber, e as respostas deveriam sair pelo domínio do projeto, não pelo meu Gmail pessoal.

A resposta de sempre é o Google Workspace, pago por usuário, por mês. Justo para uma empresa. Um pouco demais para um projeto com duas pessoas e um endereço compartilhado.

Meus domínios já estavam no Cloudflare, então montei tudo por lá e continuei usando o Gmail que já fica aberto o dia inteiro.

## Receber

Essa é a parte fácil. No Cloudflare, ative o **Email Routing** do domínio e crie uma regra:

```
contato@exemplo.com → voce@gmail.com
```

O destino precisa confirmar uma vez um e-mail do Cloudflare. O roteamento é gratuito.

Um aviso: o Email Routing assume os registros MX do domínio. Se ele já tem caixas de e-mail em outro lugar, elas param de receber. Deixei outro domínio quieto exatamente por isso.

## Compartilhar com outra pessoa

Uma regra aceita um destino só. Para duas pessoas, aponte a regra para um Email Worker:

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

O `allSettled` está ali para que um problema em um endereço não impeça a outra pessoa de receber.

Cada destino precisa ser confirmado antes. Depois, troque a ação da regra de "Send to an email" para "Send to a Worker". Ele roda dentro da cota normal de Workers, que no plano grátis é de 100 mil execuções por dia. Não espero ficar tão popular.

## Enviar

Receber é metade do caminho. Se você responde pelo endereço pessoal, acabou o encanto.

O Cloudflare também tem o **Email Sending**, com SMTP. É a peça que o Gmail precisa.

1. No Email Sending, habilite o domínio. O Cloudflare mostra os registros de DNS antes de adicionar.
2. Crie um token de API com uma única permissão: **Email Sending: Edit**.
3. No Gmail do computador, vá em Configurações → Contas e importação → Enviar e-mail como → Adicionar outro endereço de e-mail.

| Campo | Valor |
|---|---|
| Servidor SMTP | `smtp.mx.cloudflare.net` |
| Porta | `465` |
| Segurança | SSL |
| Usuário | `api_token` |
| Senha | o token que você criou |

O usuário é mesmo o texto `api_token`. E é SSL, não TLS: a opção "TLS" do Gmail significa STARTTLS na porta 587, que o Cloudflare não aceita.

O Gmail manda um código de confirmação para o endereço novo, que chega pelo roteamento que você acabou de montar. A partir daí, o campo **De** vira uma lista.

Também recomendo marcar a opção de responder pelo mesmo endereço em que a mensagem foi recebida. Senão você vai esquecer de trocar. Eu esqueceria.

## Antes de copiar

- **Enviar para qualquer pessoa exige o plano pago de Workers**, a partir de US$ 5 por mês para a conta inteira. Ele inclui 3 mil e-mails por mês. No plano grátis, só dá para enviar a endereços que você verificou.
- **Também existe um limite diário.** O meu é de 200 e-mails por dia, dividido entre todos os domínios da conta, incluindo os e-mails que meus apps enviam.
- **O token não fica preso a um domínio.** Ele consegue enviar por qualquer domínio habilitado na conta. Não compartilhe. Crie um por pessoa, para poder revogar um sem quebrar o outro.
- **Confira o registro DMARC.** O Cloudflare sugeriu `p=reject` no meu, o que pede aos outros servidores que recusem e-mails daquele domínio que falhem na autenticação. Se outro serviço já envia pelo seu domínio, resolva isso antes.
- **Quem recebe o endereço consegue redefinir a senha** das contas criadas com ele. Escolha essas pessoas com isso em mente.

Isso não substitui o Workspace. Não tem caixa compartilhada, não tem agenda, e você não vê se a outra pessoa já respondeu.

Mas, para um projeto pequeno que só precisa parecer ele mesmo ao responder um e-mail, é suficiente.
