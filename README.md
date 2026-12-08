# Lista de Tarefas — Mobile (Android)

React Native com Expo, focado em Android por enquanto (iOS pode ser
adicionado depois só ajustando `platforms` no `app.json` — o código já é
compartilhado entre as duas plataformas).

## Rodando localmente

```bash
npm install
npx expo start
```

Abre o app **Expo Go** no seu celular Android (Play Store) e escaneia o QR
code que aparece no terminal — não precisa instalar Android Studio nem
gerar APK pra testar em desenvolvimento.

Se preferir um emulador Android (via Android Studio já instalado):
```bash
npm run android
```

## Configurando a URL da API

Configurar a URL em `app.json`, campo `expo.extra.apiUrl`, ou definir `EXPO_PUBLIC_API_URL` no ambiente de execução:

- **Exemplo para aparelho físico:** `EXPO_PUBLIC_API_URL=http://192.168.2.140:8080 npx expo start`
- **Emulador Android**: use `http://10.0.2.2:8080` (é como o emulador
  enxerga o "localhost" da sua máquina) — já está configurado assim por
  padrão.
- **Celular físico** (via Expo Go): troque pelo IP da sua máquina na rede
  local (ex: `http://192.168.0.15:8080`) ou, melhor ainda, pelo IP público
  da EC2 do backend já provisionado.

## Gerando um APK para instalar direto no celular (sem loja)

Usando o **EAS Build** (serviço gratuito da Expo para builds na nuvem, não
precisa de Android Studio local):

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

Ao final, o EAS te dá um link para baixar o `.apk` direto no celular.

## Estrutura

```
src/
├── api/          # cliente axios + funções de chamada à API
├── types/        # mesmos tipos TypeScript do projeto web
├── navigation/    # bottom tabs (Hoje / Ranking)
├── screens/       # HomeScreen, AddTaskScreen, RankingScreen
└── components/    # TaskItem
```

## O que ainda falta (próximos passos)

- **Tela de login** — hoje o `usuarioLogado` em `HomeScreen.tsx` é
  hardcoded (`TODO` no código); falta implementar autenticação real e
  guardar o usuário logado em contexto/AsyncStorage, igual ao token.
- **Seletor de catálogo na tela "Nova tarefa"** — hoje o
  `taskTemplateId` é um placeholder fixo; falta buscar a lista real do
  catálogo (`GET /task-templates`) e deixar o usuário escolher.
- **Ícones de navegação** — as abas "Hoje" e "Ranking" estão sem ícone
  ainda (dá pra usar `@expo/vector-icons`, que já vem com o Expo).
