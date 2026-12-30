/* =====================================================================
   DADOS DO SITE - edite aqui sem medo (faça um backup em disquete antes)

   REPOSITÓRIOS
   Os de baixo são de mentirinha. Para trocar por um de verdade, preencha
   "link" e o cartão passa a abrir o endereço em vez da janelinha:

     { nome: 'meu-projeto', desc: 'O que ele faz.', lang: 'Java',
       cor: '#b07219', estrelas: 3, forks: 0, fixado: true,
       link: 'https://github.com/usuariohardt/meu-projeto' }
   ===================================================================== */
var DADOS = {
  repos: [
    {
      nome: 'gambiarra.js', fixado: true, novo: true,
      desc: 'Não apague o comentário da linha 42. Ninguém sabe o motivo, mas sem ele para tudo.',
      lang: 'Gambiarra', cor: '#ff9900', estrelas: 1999, forks: 1,
      arquivos: [
        ['nao_mexer/', 'mexi', 'ontem'],
        ['gambiarra.js', 'ajustes', 'há 2 dias'],
        ['gambiarra.js.bak', 'ajustes', 'há 2 dias'],
        ['linha42.txt', 'NÃO APAGAR', 'há 27 anos']
      ],
      leiame: 'Funciona. Por favor, não pergunte.'
    },
    {
      nome: 'projeto_final_v2_AGORA_VAI', fixado: true,
      desc: 'Versão definitiva. Substitui a projeto_final_v2_definitivo_mesmo.',
      lang: 'ZIP', cor: '#cc0000', estrelas: 2, forks: 14,
      arquivos: [
        ['projeto_final.zip', 'versão final', 'segunda'],
        ['projeto_final_corrigido.zip', 'agora sim é a final', 'terça'],
        ['projeto_final_v2.zip', 'desculpa, é essa', 'quarta'],
        ['usar_esta.zip', 'não usar esta', 'hoje, 23h59']
      ],
      leiame: 'Controle de versão de raiz: cada arquivo é um branch.'
    },
    {
      nome: 'gerador-de-desculpas', fixado: true, executa: 'desculpa',
      desc: 'Produz uma justificativa técnica para qualquer atraso. Este funciona: abra e execute.',
      lang: 'Lábia', cor: '#ff33cc', estrelas: 640, forks: 64,
      arquivos: [
        ['desculpa.exe', 'adiciona culpa do DNS', 'há 1 hora'],
        ['motivos.txt', 'mais 3 motivos', 'há 1 hora']
      ],
      leiame: 'Clique em Executar e copie o resultado para a reunião.'
    },
    {
      nome: 'centralizar-div', fixado: true,
      desc: 'Três tabelas aninhadas, um GIF transparente de 1 pixel e muita fé.',
      lang: 'HTML', cor: '#e34c26', estrelas: 50, forks: 50,
      arquivos: [
        ['index.html', 'quase no meio', 'há 3 dias'],
        ['index2.html', 'um pouco pra esquerda', 'há 3 dias'],
        ['spacer.gif', 'o herói da internet', 'há 25 anos']
      ],
      leiame: 'Está centralizado se você inclinar um pouco a cabeça.'
    },
    {
      nome: 'sair-do-vim', fixado: true,
      desc: 'Pesquisa em andamento. O autor ainda está lá dentro. Mandem comida.',
      lang: ':wq!', cor: '#019733', estrelas: 404, forks: 0,
      arquivos: [
        [':q', 'tentativa 1', 'há 9 anos'],
        [':q!', 'tentativa 2', 'há 9 anos'],
        ['tirar_da_tomada.md', 'solução estável', 'há 8 anos']
      ],
      leiame: 'Se você está lendo isto, avise a minha família.'
    },
    {
      nome: 'driver-de-impressora', fixado: true,
      desc: 'Lenda urbana. Dizem que uma vez imprimiu, mas ninguém tirou foto.',
      lang: 'Papel atolado', cor: '#808080', estrelas: 0, forks: 3,
      arquivos: [
        ['bandeja_2.dll', 'troca para a bandeja 1', 'há 6 meses'],
        ['sem_ciano.log', 'documento é preto e branco', 'há 6 meses']
      ],
      leiame: 'Desligue, ligue, desligue, ligue. Pronto, agora desista.'
    },
    {
      nome: 'lista-de-tarefas-42',
      desc: 'A quadragésima segunda lista de tarefas. Falta marcar "terminar as outras 41".',
      lang: 'JavaScript', cor: '#f1e05a', estrelas: 1, forks: 0,
      arquivos: [
        ['tarefas.js', 'commit inicial', 'há 4 anos'],
        ['TODO.txt', 'TODO: fazer o TODO', 'há 4 anos']
      ],
      leiame: '[ ] Escrever o LEIAME'
    },
    {
      nome: 'este-site', fonte: true,
      desc: 'O código desta página aqui. Zero framework, zero build, 100% GIF.',
      lang: 'HTML', cor: '#e34c26', estrelas: 1, forks: 0,
      /* quando o 4º item existe, o arquivo vira link */
      arquivos: [
        ['index.html', 'mais um GIF', 'agora', 'index.html'],
        ['estilo.css', 'menos bom gosto', 'agora', 'estilo.css'],
        ['dados.js', 'textos e repositórios', 'agora', 'dados.js'],
        ['tosqueira.js', 'cobrinha', 'agora', 'tosqueira.js']
      ],
      leiame: 'Para mudar os textos, comece pelo dados.js.'
    }
  ],

  habilidades: [
    ['Apertar F5 até funcionar', 100],
    ['"Na minha máquina funciona"', 98],
    ['Desligar e ligar de novo', 87],
    ['Centralizar uma div', 12],
    ['Sair do Vim', 3]
  ],

  conquistas: {
    disquete: ['Ctrl+S Compulsivo', 'Salvou o mesmo arquivo 11 vezes sem ter mudado nada. Só por garantia.'],
    cafe: ['Compilado a Café', 'Converteu 1.000 litros de café em código. O código não compilou, mas o café estava bom.'],
    inseto: ['Não É Bug', 'Convenceu alguém de que era uma funcionalidade.']
  },

  desculpas: [
    'É cache. Limpa o cache.',
    'Deve ser o DNS. É sempre o DNS.',
    'Estranho, na minha máquina funciona.',
    'Isso não é bug, é uma regra de negócio não documentada.',
    'Está pronto, só falta testar.',
    'Está testado, só falta ficar pronto.',
    'O estagiário mexeu. (Não temos estagiário.)',
    'Funcionava até alguém olhar.',
    'Já corrigi, é que ainda não propagou.',
    'É um problema conhecido. Agora você também conhece.',
    'O servidor está atualizando o Windows: 30%.',
    'Vou abrir um chamado para abrir o chamado.'
  ],

  /* recado que já vem no livro de visitas */
  recados: [
    { nome: 'Webmaster', de: 'Joinville - SC', data: '31/12/1999 23:59', texto: 'Primeiro!!! Testando o livro de visitas... 1, 2, 3, som. Se o bug do milênio não comer este recado, está funcionando \\o/' }
  ]
};
