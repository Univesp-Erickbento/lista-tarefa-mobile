# Changelog

Todas as mudanças relevantes deste projeto serão registradas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [0.4.0] - 2026-12-07

### Adicionado
- Utilitário `src/utils/data.ts` com `intervaloDeHoje()` calculando início e fim do dia no fuso horário local do aparelho.
- Funções `listarTarefasDaFamilia`, `avaliarTarefa`, `solicitarLinkDeSenha` e `redefinirSenha` em `src/api/tarefas.ts`.
- Configuração `eas.json` com perfil `preview` para geração direta de `.apk` via EAS Build.

### Alterado
- `listarMinhasTarefas` agora envia intervalo `?inicio=...&fim=...` em vez de `?data=...`.
- `HomeScreen` carrega tarefas da família inteira para administradores (`podeGerenciarTarefas`) e apenas as tarefas próprias para membros comuns.
- Cálculo de pontos no cabeçalho da `HomeScreen` filtrado para somar somente as tarefas atribuídas ao usuário logado.
- Botão `+ Adicionar tarefa` na `HomeScreen` exibido apenas para administradores.
- Tratamento de erro ao falhar o carregamento de tarefas na `HomeScreen` com alerta ao usuário.

## [0.3.0] - 2026-12-04

### Adicionado
- Contexto de autenticação (`AuthContext`) com persistência de sessão (`token` e `usuario`) no `AsyncStorage`.
- Tela de login (`LoginScreen`) integrada ao endpoint `POST /auth/login`.
- Tela de cadastro (`RegisterScreen`) para criação de família e administrador via `POST /auth/cadastro`.
- Botão **Sair** no cabeçalho da tela inicial (`HomeScreen`).

### Alterado
- Navegação principal (`RootNavigation`) condicionada ao estado de autenticação, separando o fluxo de login/cadastro das abas principais.
- `HomeScreen` passou a utilizar o usuário autenticado no lugar do usuário fixo temporário.
- URL padrão da API em `app.json` ajustada para `http://192.168.15.4:8080` para testes na rede local.

### Corrigido
- Adicionado `SafeAreaView` (`edges={["top"]}`) no `App.tsx` para evitar sobreposição do conteúdo com a status bar e câmera frontal no Android.
- Adicionado interceptador de resposta HTTP para limpar a sessão e redirecionar ao login quando a API retornar `401`.
- Tratamento de erros nas requisições de `HomeScreen` e `RankingScreen` para evitar alertas de promise rejeitada sem tratamento.

## [0.2.0] - 2026-12-03

### Adicionado
- Aba Catálogo com listagem, estatísticas por membro e criação de novos itens.
- Aba Família com listagem de membros, cadastro e criação de ramos familiares.
- Seletor nativo de data e hora para Android.
- Fluxos de atribuição a partir dos itens do catálogo e dos membros da família.
- Pré-seleção de tarefa ou responsável na tela Nova tarefa.
- Confirmação após a criação de uma tarefa.

### Alterado
- Tela Nova tarefa agora usa os dados reais do catálogo e da família, com seleção de data, hora e pontos.
- Navegação ampliada com as abas Hoje, Catálogo, Família e Ranking.
- Estrutura da API móvel alinhada aos endpoints utilizados pelo projeto web.

### Corrigido
- Removidos os valores fixos temporários usados no fluxo de criação de tarefas.
