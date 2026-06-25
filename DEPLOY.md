# Deploy na Vercel

## 1. GitHub

Crie um repositorio vazio no GitHub chamado `colorindovoce-kids`.

Depois, no terminal dentro desta pasta:

```bash
git remote add origin https://github.com/SEU-USUARIO/colorindovoce-kids.git
git branch -M main
git push -u origin main
```

## 2. Vercel

Na Vercel:

1. Clique em Add New > Project.
2. Importe o repositorio do GitHub.
3. Framework Preset: Vite.
4. Build Command: `pnpm build`.
5. Output Directory: `dist`.
6. Adicione as variaveis de ambiente:

```bash
VITE_SUPABASE_URL=https://dphisobhgqyebouzzppe.supabase.co
VITE_SUPABASE_ANON_KEY=cole-a-publishable-key
```

7. Clique em Deploy.

## 3. Depois do deploy

Teste:

- pagina inicial
- `/admin`
- cadastro de produto
- upload de imagem
- carrinho
- envio para WhatsApp
