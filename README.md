# Central de Compras — Protótipo para Vercel

Protótipo estático feito com HTML, CSS e JavaScript puro. Não utiliza banco de dados nem backend.

## Publicar na Vercel
1. Extraia `prototipo_compras_vercel.zip`.
2. Acesse https://vercel.com e crie um novo projeto.
3. Importe a pasta/repositório com os arquivos `index.html`, `styles.css` e `app.js`.
4. Framework Preset: **Other**.
5. Build Command: deixe vazio.
6. Output Directory: `.` (raiz do projeto).
7. Clique em Deploy.

Também pode publicar conectando o repositório GitHub que contém estes arquivos.

## Como testar
- Use o seletor “Visualizar como” na barra lateral para alternar entre Funcionário, Comprador e Diretoria.
- O seletor “Loja” permite alternar as lojas para os perfis que têm visão das duas.
- Crie solicitações, abra detalhes, aprove produtos, registre compra e simule recebimento.
- Os dados ficam no `localStorage` do navegador. Cada navegador/dispositivo terá seus próprios dados; não há sincronização entre usuários.

## Limitações intencionais
- Não existe autenticação real. O seletor de perfil serve apenas para demonstração.
- Não existe banco de dados, upload real de arquivos, push notification, chat ou integração de e-mail/WhatsApp.
- Os dados iniciais são fictícios.
- Os relatórios são exportados em CSV (compatível com Excel).
- Não use dados reais ou informações confidenciais neste protótipo.


## Iniciar com Node.js (CMD / PowerShell)

Requisito: Node.js instalado.

1. Abra a pasta do projeto no Explorador de Arquivos.
2. Clique na barra de endereço, digite `cmd` e pressione Enter.
3. Execute:

```bash
npm start
```

4. Abra `http://localhost:3000` no navegador.
5. Para parar o servidor, volte ao terminal e pressione `Ctrl + C`.

Para desenvolvimento com reinicialização automática ao alterar `server.js`:

```bash
npm run dev
```

O servidor Node.js serve os arquivos estáticos. Ele ainda não é um backend com banco de dados; os dados de demonstração continuam guardados no armazenamento local (`localStorage`) de cada navegador.


## Fluxo de compra e recebimento
- O comprador registra a compra; o item passa para **Já pedido / Comprado**.
- Quando o produto chega fisicamente, o comprador abre a solicitação e toca em **Marcar que chegou** no item correspondente.
- O item passa para **Aguardando entrega / confirmação** (status interno `delivery`).
- O funcionário abre a mesma solicitação e toca em **Confirmar que recebi** no produto que chegou.
- O item passa para **Recebido**, e a movimentação fica no histórico.


## PWA e atualização após deploy

O projeto agora inclui:
- `manifest.webmanifest`: nome, ícones e modo de instalação.
- `sw.js`: cache offline com estratégia network-first.
- `pwa.js`: registro do Service Worker e verificação de atualização quando o app é aberto.
- Ícones 192x192, 512x512 e maskable.

Depois de publicar uma nova versão na Vercel, o aplicativo verifica o `sw.js` no servidor quando é aberto. Quando identifica uma nova versão, instala o novo cache e recarrega a página automaticamente para carregar os arquivos atualizados. Se estiver sem internet, utiliza a última versão em cache.

Observação: o navegador precisa abrir/conectar ao site para descobrir um deploy novo. Um PWA não consegue receber uma publicação enquanto está totalmente fechado e sem conexão.


## Módulo de transferências entre lojas (protótipo)

Foi incluído o módulo **Transferências entre lojas**, integrado ao menu da Central de Compras. Permite solicitar transferências nos dois sentidos (CNL ↔ GCR), cadastrar vários produtos, informar disponibilidade parcial, manter quantidade pendente, registrar envios parciais e confirmar recebimentos. Os dados de demonstração ficam em `localStorage` no navegador, separados dos registros de compras.

Nesta versão, o seletor de perfil continua sendo uma simulação: funcionários conseguem executar ações na loja selecionada; comprador e diretoria visualizam. A autorização individual por usuário e loja deverá ser aplicada quando o sistema receber login e banco de dados Supabase.


## Atualização de 30/12/2026
- Corrigido o registro dos eventos das ações dos cartões de transferência (disponibilidade, envio, recebimento, edição, cancelamento, exclusão e histórico).
- Adicionada validação e tratamento de erros nas ações.
- Atualizada a identidade visual com o logotipo oficial Verona e ícones PWA.
- Cache do PWA atualizado para v8.


## Dossiê complementar de auditoria — 30/12/2026

Pontos adicionais identificados na revisão do código:
- `transfers_2.js` é arquivo redundante/não utilizado: não deve ser editado como fonte principal; `index.html` carrega `transfers.js`.
- A função `status(it)` precisa representar explicitamente itens integralmente cancelados; caso contrário, podem aparecer como solicitados.
- Ordenações baseadas em `localeCompare` sobre datas `DD/MM/YYYY` ou textos de histórico não garantem ordem cronológica.
- A leitura de `verona_demo_requests` em `app.js` precisa tratar JSON corrompido; o salvamento também deve tratar indisponibilidade/limite do armazenamento.
- `exportCsv` deve escapar campos CSV e revogar a URL temporária após o início do download, inclusive em fluxos de erro.
- O `controllerchange` do PWA pode provocar recarregamento automático ao trocar o controlador; não é prova de loop infinito, mas requer controle para evitar reload desnecessário. `skipWaiting()` e `clients.claim()` aceleram a ativação e troca de controlador.
- A duplicação da chave `.png` em `server.js` é redundante e deve ser removida.
- A combinação de `hidden`, classe `open` e regras CSS com `!important` nos diálogos deve ser simplificada para uma única estratégia por modal.
- O cadastro de transferência agora abre em modal próprio, com fechamento por botão, clique no fundo e tecla Escape, mantendo adaptação para celular.

Estes itens são uma lista de auditoria e correção. A presença de um item no dossiê não significa que todos os demais já foram corrigidos.
