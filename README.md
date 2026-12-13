# 📦 TradeControl

**O braço direito do promotor de vendas:** rota do dia, validades, fotos de gôndola e relatório da visita em um só app, direto no celular.

🔗 **Acesse:** https://joaoguilhermereis.github.io/tradecontrol/

## 💡 Por que existe

Quem é promotor sabe: anotar validade no papel, caçar foto na galeria e montar relatório no WhatsApp toma um tempo que deveria ser da gôndola. O TradeControl nasceu dessa rotina.

## ✨ O que ele faz

- 🗺️ **Rotas:** cadastro de lojas e rotas por dia da semana, com a ordem das visitas.
- 🏪 **Visitas:** controle por setor, observações e fotos dentro de cada setor.
- 📷 **Bipagem:** leitura de código de barras EAN-13 e EAN-8 pela câmera.
- ⏰ **Validades:** um lote para cada data, alertas configuráveis e aviso de PVPS.
- 🖼️ **Gôndola:** fotos identificadas por indústria e setor.
- ⚠️ **Ocorrências:** ruptura, falta de estoque, exposição e outras, com prioridade.
- 📄 **Relatórios:** PDF, Excel, CSV e resumo pronto para o WhatsApp.
- 📚 **Histórico:** filtros por loja, indústria e período.
- 💾 **Backup:** exportação e restauração completa em JSON.

## 🔒 Seus dados ficam com você

Não tem login nem servidor: registros e fotos ficam no próprio aparelho (IndexedDB). Faça backups com frequência, porque limpar os dados do navegador apaga tudo.

Para buscar a imagem de um produto, o app consulta o código de barras no Open Food Facts e no Open Products Facts.

## 📲 Instalar no celular

- **Android (Chrome):** menu → *Instalar app*.
- **iPhone (Safari):** *Compartilhar* → *Adicionar à Tela de Início*.

Depois do primeiro acesso, o app funciona sem internet. A busca de imagens precisa de conexão.

## 🛠️ Tecnologias

React · TypeScript · Vite · Tailwind CSS · Dexie (IndexedDB) · Recharts · ZXing · jsPDF · SheetJS · PWA

## 🚀 Rodando no seu computador

Requer Node 20.19+ ou 22.12+.

```bash
git clone https://github.com/JoaoGuilhermeReis/tradecontrol.git
cd tradecontrol
npm install
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm test` | roda os testes |
| `npm run build` | gera a versão de produção |

Cada `push` na branch `main` testa e publica no GitHub Pages.

## 🧱 Estrutura

```
src/
├── pages/        telas
├── components/   peças reutilizáveis
├── services/     regras de negócio e exportações
├── data/         banco local e consultas
└── domain/       modelos de dados
```

## 🔭 Próximos passos

- [ ] Notificações de vencimento
- [ ] Edição de indústrias e setores
- [ ] Foto de antes e depois
- [ ] Login, coordenador e sincronização na nuvem

## 👨‍💻 Autor

**João Guilherme Vieira Reis**, promotor de vendas e estudante de Análise e Desenvolvimento de Sistemas.

[GitHub](https://github.com/JoaoGuilhermeReis)
