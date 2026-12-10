# App Loja Vita: como instalar

A pasta `loja-vita-app` é um **aplicativo web instalável (PWA)**. Depois de instalado:
- ele aparece com o ícone da Loja Vita na tela inicial ou no menu Iniciar;
- abre em janela própria, como app;
- continua funcionando **sem internet**.

## 1. Colocar o app num endereço com https (uma vez só)

Para ser instalado, o app precisa estar num endereço https. Escolha um destes caminhos:

**Opção A: Netlify Drop (o mais rápido, grátis)**
1. Abra **app.netlify.com/drop** no computador.
2. Arraste a pasta `loja-vita-app` inteira para a página.
3. Copie o endereço que aparece, por exemplo `https://loja-vita-xxxx.netlify.app`.

**Opção B: GitHub Pages (junto do Gestão360)**
1. Copie a pasta `loja-vita-app` para dentro do repositório do Gestão360, numa pasta `loja/`.
2. Publique. O endereço fica `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/loja/`.

## 2. Instalar em cada aparelho

| Aparelho | Como instalar |
|---|---|
| **Tablet ou celular Android (totem)** | Abra o endereço no **Chrome** › menu ⋮ › **Instalar app** (ou "Adicionar à tela inicial"). |
| **iPad ou iPhone** | Abra no **Safari** › botão Compartilhar › **Adicionar à Tela de Início**. |
| **Computador Windows** | Abra no **Edge** ou no **Chrome** › ícone de instalar na barra de endereço (ou menu › Aplicativos › **Instalar este site como aplicativo**). |

## 3. Usar como totem na loja
- No Android e no Windows, segure ou clique com o botão direito no ícone do app e escolha o atalho **"Totem em tela cheia"**. O app abre direto na tela inicial roxa, sem a barra de gestão.
- Endereço direto do totem: o endereço do app com `?modo=totem` no final.
- Para travar o tablet no app, use a **fixação de tela** do Android (Configurações › Segurança › Fixar app) ou o **Acesso Guiado** do iPad (Ajustes › Acessibilidade › Acesso Guiado).
- Se ninguém tocar na tela por 90 segundos, o totem volta ao início sozinho.

## 4. Atalhos do app
Totem em tela cheia · Pedidos · Estoque · Painel de vendas.

## 5. Atualizar o app
1. Troque os arquivos no mesmo endereço.
2. No arquivo `sw.js`, mude `loja-vita-v1` para `loja-vita-v2` (e assim por diante). Os aparelhos pegam a versão nova na próxima vez que abrirem o app com internet.

## Observações
- Esta versão usa **dados de exemplo**, e cada aparelho guarda os próprios pedidos e o próprio estoque.
- Para que totem, celulares e gestão vejam os mesmos dados, o app precisa estar ligado ao banco do Gestão360. Essa ligação está descrita no prompt da Loja Vita.
