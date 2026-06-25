# ColorindoVoce Kids

Catalogo React para roupas infantis femininas com carrinho e envio de pedido pelo WhatsApp.

## Rodar localmente

```bash
pnpm install
pnpm dev
```

Abra `http://127.0.0.1:5173`.

## Admin

O painel fica em `http://127.0.0.1:5173/admin`.

Sem Supabase configurado, a loja usa produtos de exemplo locais. Para ativar o admin de verdade:

1. Crie um projeto no Supabase.
2. Rode o SQL de `supabase/schema.sql` no SQL Editor do Supabase.
3. Crie um usuario em Authentication > Users.
4. Copie `.env.example` para `.env`.
5. Preencha:

```bash
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica
```

6. Reinicie o servidor local.

## Deploy gratuito

Sugestao:

- Vercel para hospedar o app.
- Supabase para banco, login e imagens.

Na Vercel, configure as mesmas variaveis:

```bash
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

O arquivo `vercel.json` ja redireciona `/admin` para o app React.

## Atualizar banco existente

Se voce ja rodou o SQL inicial antes da area de redes sociais, rode tambem:

```text
supabase/site-settings-migration.sql
```

Essa migracao cria a configuracao de logo, texto do rodape e links sociais editaveis no admin.
