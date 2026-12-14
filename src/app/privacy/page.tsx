import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy · Política de Privacidade",
  description: "Privacy policy for the apps and tools operated by Rodrigo Klosowski.",
};

const updated = "2026-12-14";

const H = ({ children }: { children: React.ReactNode }) => (
  <h2 className="pt-4 text-lg font-bold text-gray-900 dark:text-white">{children}</h2>
);
const Contact = ({ label }: { label: string }) => (
  <a className="text-cyan-600 underline" href="https://rklosowski.com">
    {label}
  </a>
);

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16 font-mono text-sm leading-relaxed text-gray-700 dark:text-gray-300">
      <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Privacy Policy</h1>
      <p className="mb-8 text-gray-500">Last updated: {updated}</p>
      <section className="space-y-4">
        <p>
          This policy covers the apps and internal tools operated by Rodrigo Klosowski to manage the social media,
          advertising and newsletters of products we own or operate.
        </p>
        <H>What we access</H>
        <p>
          Social media pages and accounts, and ad accounts, that we own or manage and connect ourselves; the content we
          publish there, its comments and aggregated insights; and, for newsletters, the email address and name a person
          gives when subscribing.
        </p>
        <H>How we use it</H>
        <p>
          Only to publish and schedule our own posts, reply to comments, measure our campaigns and send newsletters people
          subscribed to. We do not sell or share personal data.
        </p>
        <H>Storage and security</H>
        <p>
          Data is stored on servers we operate, with access tokens encrypted and access limited to the people who manage
          these products, for as long as the account or subscription is active.
        </p>
        <H>Your choices and data deletion</H>
        <p>
          Unsubscribe from any newsletter with the link in each email. To ask for the deletion of your data or to
          disconnect an account, write to us through the <Contact label="contact on rklosowski.com" />; we delete it
          within 30 days.
        </p>
      </section>

      <hr className="my-12 border-black/10 dark:border-white/10" />

      <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Política de Privacidade</h1>
      <p className="mb-8 text-gray-500">Atualizada em: {updated}</p>
      <section className="space-y-4">
        <p>
          Esta política cobre os apps e ferramentas internas operados por Rodrigo Klosowski para gerir as redes sociais,
          os anúncios e as newsletters de produtos nossos ou que operamos.
        </p>
        <p>
          <strong>O que acessamos:</strong> páginas e contas em redes sociais e contas de anúncios que são nossas ou que
          administramos; o conteúdo que publicamos, seus comentários e métricas agregadas; e, nas newsletters, o e-mail e
          o nome informados na inscrição.
        </p>
        <p>
          <strong>Como usamos:</strong> só para publicar e agendar nossos posts, responder comentários, medir nossas
          campanhas e enviar as newsletters assinadas. Não vendemos nem compartilhamos dados pessoais.
        </p>
        <p>
          <strong>Armazenamento:</strong> em servidores que operamos, com tokens de acesso criptografados e acesso restrito
          a quem administra esses produtos, enquanto a conta ou a inscrição estiver ativa.
        </p>
        <p>
          <strong>Seus direitos e exclusão de dados:</strong> descadastre-se pelo link em cada e-mail. Para pedir a
          exclusão dos seus dados ou desconectar uma conta, fale conosco pelo <Contact label="contato em rklosowski.com" />;
          excluímos em até 30 dias (LGPD).
        </p>
      </section>
    </main>
  );
}
