# MI Fitness — Loja Virtual & Painel Administrativo

Site responsivo de moda fitness feminina com vitrine editorial, sacola com cupom de desconto, pedido personalizado para o WhatsApp (`+55 62 98636-5313`) e painel administrativo (`/admin`) pronto para publicação no **Netlify**.

## Recursos

- **Vitrine (`/`)**:
  - Paleta neutra (bege, rosé e marrom) inspirada na logo da MI Fitness.
  - Busca por peça, cor ou referência; filtros por categoria e promoções; ordenação por destaque e preço.
  - Seleção de tamanho com controle de estoque.
  - Sacola lateral com ajuste de quantidades, cupom de desconto (`BEMVINDA10` já cadastrado como exemplo), dados da cliente (nome, entrega/retirada, endereço, forma de pagamento e observação) e envio automático para o WhatsApp.
- **Painel da loja (`/admin`)**:
  - **Produtos**: cadastrar, editar, exibir/ocultar, marcar novidade, definir preço normal e promocional, gerenciar estoque por tamanho (`PP`, `P`, `M`, `G`, `GG`, `Único`) e fazer upload de múltiplas fotos.
  - **Cupons**: criar, editar, ativar/desativar, definir porcentagem de desconto e validade.
  - **Configurações da Loja**: editar nome, WhatsApp, Instagram, barra de aviso superior, textos e foto do banner principal e logo.

## Rodar localmente

```bash
npm install
npm run dev
```

Acesse:
- Loja: `http://localhost:3000`
- Painel admin: `http://localhost:3000/admin` (senha padrão local: `mifitness2026`)

> Sem `NETLIFY_DB_URL`, o projeto salva dados e uploads automaticamente na pasta `.local-data/` para facilitar testes locais.

## Publicar no Netlify

1. Suba este repositório para o GitHub (ou conecte pelo Netlify CLI).
2. No Netlify, crie um novo site conectado ao repositório:
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
   - O arquivo `netlify.toml` já está configurado e o pacote `@netlify/database` provisiona automaticamente o banco Postgres e aplica a migração em `netlify/database/migrations/`.
   - As fotos enviadas pelo painel são salvas automaticamente no **Netlify Blobs**.
3. Em **Site configuration → Environment variables**, defina (com escopo **Builds** e **Functions**):
   - `ADMIN_PASSWORD`: senha forte da dona da loja para acessar `/admin`
   - `ADMIN_SESSION_SECRET`: uma chave aleatória longa (ex.: 32+ caracteres)
4. Faça um **Redeploy** após definir as variáveis de ambiente.
