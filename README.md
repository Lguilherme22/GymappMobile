# Pulso — acompanhamento de treinos

**Projeto acadêmico individual**

- **Alunos:** Luis Guilherme Barros Rosa e Matheus Lucas
- **Tema:** cadastro e acompanhamento de treinos de academia
- **Plataforma:** React Native com Expo

## Sobre o aplicativo

O Pulso ajuda a registrar sessões de treino e acompanhar a consistência. O aplicativo tem três telas navegáveis:

1. **Início:** resumo semanal, minutos acumulados e treinos recentes.
2. **Novo treino:** cadastro do nome, grupo muscular e duração da sessão.
3. **Histórico:** lista dos treinos registrados, com opção de remover um item.

Os registros são persistidos localmente com **AsyncStorage**, sem necessidade de conta ou conexão com a internet. A tela de histórico usa **FlatList** para exibir a lista. Ao salvar um treino em um aparelho iOS ou Android, o app usa **retorno tátil/vibração** por meio de `expo-haptics`.

## Como executar

Requisitos: Node.js LTS e Expo Go no celular (ou um emulador Android/iOS).

```bash
npm install
npm start
```

Leia o QR code com o Expo Go ou escolha um emulador no menu do Expo. Para executar no navegador:

```bash
npm run web
```

## Tecnologias

- React Native e Expo
- AsyncStorage para armazenamento local persistente
- FlatList para a listagem do histórico
- Expo Haptics para retorno tátil nativo ao salvar

## Estrutura

- `App.js` — telas, navegação, formulário, lista e persistência.
- `app.json` — configuração do aplicativo Expo.
- `package.json` — dependências e comandos.
- `prints/` — capturas das três telas incluídas no documento PDF de entrega.

## Entrega

O arquivo `prints/telas-do-aplicativo.pdf` contém capturas das telas Início, Novo treino e Histórico. O ZIP de código-fonte inclui os arquivos do projeto e essas capturas; dependências instaladas (`node_modules`) não são incluídas.
