# Maycol Duarte Team — Plataforma de Alta Performance

Plataforma Web/Mobile-First de consultoria esportiva (Treino, Dieta, Hidratação, Gamificação de Constância, Evolução Corporal e Painel do Treinador), construída com React 19, Vite, Tailwind CSS v4 e Supabase (Auth + Postgres + RLS).

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3005`.

## Contas de Demonstração (Supabase Live)

- **Aluna (Michelly — Protocolo ABCD + Dieta reais):** `michelly@maycolduarte.com` / `Atleta2026!`
- **Coach (Maycol Duarte — Painel Studio Admin):** `coach@maycolduarte.com` / `Maycol2026!`

## Como inserir a foto oficial do Maycol

Salve a foto vertical (`4:5`, recomendado `1200×1500px`) em:

```
public/assets/maycol-hero.webp
```

O componente `MaycolHeroStage` detecta a imagem automaticamente e aplica vinheta cinematográfica de estúdio sobre os 3 temas (**Bronze Imperial**, **Monochrome Noir** e **Atelier Marfim**).
