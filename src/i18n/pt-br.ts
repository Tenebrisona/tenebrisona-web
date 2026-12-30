import type { Dictionary } from './en'

export const ptBr: Dictionary = {
  meta: {
    siteName: 'Tenebrisona',
    ogAlt: 'A palavra Tenebrisona sob um eclipse que guarda um olho aberto',
    home: {
      title: 'Tenebrisona: soundboard de horror cósmico para Call of Cthulhu',
      description: 'Soundboard, música adaptativa e estúdio de voz, livre e gratuito, para Call of Cthulhu 7ª edição. Quando um investigador quebra, a música quebra junto.'
    },
    download: {
      title: 'Baixar o Tenebrisona para Windows e Linux',
      description: 'Instaladores, hashes SHA-256, requisitos e passo a passo do Tenebrisona, o soundboard livre e gratuito para Call of Cthulhu.'
    },
    packs: {
      title: 'Packs de som e vozes para o Tenebrisona',
      description: 'Vozes gratuitas para o modulador do Tenebrisona, prontas para importar, e packs de som CC0 para a sua mesa de Call of Cthulhu.'
    },
    docs: {
      title: 'Manual do Guardião do Tenebrisona',
      description: 'Como preparar uma sessão, conduzi-la pelo teclado, ligar o Foundry VTT e o Discord e mandar sons privados aos jogadores.'
    },
    community: {
      title: 'Comunidade do Tenebrisona',
      description: 'Tire dúvidas, vote em ideias e ache trabalho aberto no Tenebrisona, o soundboard livre e gratuito para Call of Cthulhu.'
    },
    changelog: {
      title: 'Mudanças do Tenebrisona',
      description: 'O que mudou em cada versão do Tenebrisona, para Guardiões.'
    },
    privacy: {
      title: 'Privacidade · Tenebrisona',
      description: 'O que o app Tenebrisona, este site e o bot Archivist no Discord fazem com os seus dados, e como pedir uma remoção.'
    },
    terms: {
      title: 'Termos · Tenebrisona',
      description: 'Os termos do app, do site, da comunidade e do bot do Tenebrisona: licença aberta, criações compartilhadas e material de fã.'
    },
    notFound: { title: 'Página não encontrada · Tenebrisona', description: 'Esta página não existe.' }
  },

  nav: {
    label: 'Principal',
    skip: 'Pular para o conteúdo',
    home: 'Tenebrisona, página inicial',
    menu: 'Menu',
    download: 'Baixar',
    packs: 'Packs e vozes',
    docs: 'Manual',
    community: 'Comunidade',
    changelog: 'Mudanças',
    github: 'Código-fonte no GitHub',
    language: 'Idioma',
    english: 'English',
    portuguese: 'Português do Brasil'
  },

  suggestion: {
    label: 'Sugestão de idioma',
    text: 'Este site também está em português.',
    accept: 'Ler em português',
    dismiss: 'Continuar em inglês'
  },

  footer: {
    navLabel: 'Rodapé',
    line: 'Feito por Guardiões, para Guardiões. Gratuito, sem conta e sem versão paga.',
    organization: 'Tenebrisona no GitHub',
    siteSource: 'Código deste site',
    license: 'Licença Apache 2.0',
    rss: 'Novas versões por RSS',
    discord: 'Servidor no Discord',
    privacy: 'Privacidade',
    terms: 'Termos',
    creditsTitle: 'Créditos',
    credits: 'Ícones de {gameIcons} (CC BY 3.0) e {phosphor} (MIT). Letras: Aon Cari Celtic, de Cari Buziak, IM Fell English e Source Sans 3 (OFL).',
    legalTitle: 'Aviso de material de fã',
    legal: 'Este site usa marcas e/ou direitos autorais da Chaosium Inc/Moon Design Publications LLC, conforme a {policy} da Chaosium Inc. Somos expressamente proibidos de cobrar pelo uso ou pelo acesso a este conteúdo. Este site não é publicado, endossado nem aprovado especificamente pela Chaosium Inc. Para saber mais sobre os produtos da Chaosium Inc, visite {site}.',
    policy: 'Política de Material de Fãs'
  },

  download: {
    windows: 'Baixar para Windows',
    linux: 'Baixar para Linux',
    source: 'Rodar pelo código-fonte',
    see: 'Ver todos os downloads',
    follow: 'Acompanhar os lançamentos',
    version: 'Versão {version}',
    preview: 'prévia',
    unknown: 'O GitHub não respondeu agora. Os instaladores estão na página de lançamentos.',
    none: 'O primeiro instalador ainda não saiu. Hoje o app roda pelo código-fonte, em quatro comandos.',
    otherSystem: 'Não há pacote para este sistema. Ele roda pelo código-fonte.',
    onPhone: 'O Tenebrisona roda em um computador com Windows ou Linux. Abra esta página nele para baixar.',
    hash: 'SHA-256',
    stars: 'Estrelas no GitHub: {count}',
    starsLabel: 'Estrelas no GitHub',
    downloads: '{count} downloads, sem contar atualizações',
    free: '100% livre e de código aberto (Apache 2.0)',
    smartScreenTitle: 'Aviso do Windows SmartScreen?',
    smartScreen: [
      'Pode acontecer. O SmartScreen avisa sobre arquivos que pouca gente baixou, e o instalador não tem uma assinatura paga que diga quem o publica. O aviso não quer dizer que um vírus foi encontrado.',
      'Baixe só por este site ou pelo GitHub e compare o SHA-256 do arquivo com o publicado. Se forem iguais, escolha “Mais informações” e depois “Executar assim mesmo”.',
      'Com o Controle Inteligente de Aplicativos ligado, o Windows 11 pode bloquear o app sem dar essa opção. Nesse caso, dá para rodar pelo código-fonte.'
    ]
  },

  home: {
    hero: {
      subtitle: 'O grimório sonoro sobre a mesa. Você narra, e ele cuida do pavor.',
      tryIt: 'Experimente o horror agora',
      kicker: 'Sonoplastia, música adaptativa e estúdio de voz para Call of Cthulhu 7ª edição, no Windows e no Linux.'
    },
    descent: {
      title: 'Quando eles quebram, a música quebra junto',
      text: 'Continue descendo e veja a Sanidade do grupo cair.',
      hear: 'Ouvir a queda',
      stop: 'Parar'
    },
    console: {
      title: 'Experimente o horror agora',
      lead: 'Uma mesinha tirada do app de verdade, com os mesmos sons, no seu navegador. Ponha os fones.',
      light: 'Acender o lampião',
      lightDetail: 'liga o som',
      unsupported: 'Este navegador não consegue tocar a mesa. Qualquer Chrome, Edge, Firefox ou Safari recente consegue.',
      failed: 'O navegador não deixou o som começar. Tente mais uma vez.',
      stop: 'Apagar o lampião',
      volume: 'Volume',
      playing: 'Tocando agora:',
      mute: 'Silenciar',
      unmute: 'Ligar o som',
      floating: 'Som da mini-mesa',
      backToTable: 'Voltar à mesa',
      listening: 'O que você ouve',
      off: 'O lampião está apagado.',
      bed: {
        title: 'No gramofone',
        waltz: 'Uma valsa dos anos 1920',
        cosmic: 'Ambiência inquieta',
        none: 'Silêncio'
      },
      sanity: {
        title: 'Sanidade do grupo',
        slider: 'Sanidade média do grupo',
        average: 'Média {value}',
        stops: { normal: 'Limpo', stressed: 'Abalado', broken: 'Quebrado', abyss: 'No Abismo' },
        hear: {
          normal: 'A música como foi gravada.',
          stressed: 'O disco empena um pouco, e um eco fica para trás.',
          broken: 'A agulha salta. Alguém sussurra entre duas notas.',
          abyss: 'A música afunda na água, e os sussurros estão dentro da sua cabeça.'
        }
      },
      mythos: {
        title: 'Mythos Meter',
        levels: ['Investigação', 'Presságio', 'Encontro'],
        details: ['só a ambiência', 'drone grave', 'coração e drone'],
        level: 'Nível {level}',
        vacuum: 'Vácuo',
        vacuumDetail: 'corta tudo de uma vez',
        vacuumHear: 'Tudo parou em 50 milissegundos. Só resta o zumbido de uma sala vazia.'
      },
      push: {
        title: 'Forçar a Rolagem',
        lead: 'Os dados estão no ar.',
        hold: 'Segurar a tensão',
        holding: 'Tensão no ar',
        success: 'Sucesso',
        fail: 'Desastre',
        hearHold: 'A música recua, e um relógio e um coração se apressam até você decidir.',
        hearSuccess: 'Um acorde se resolve, alguém solta o ar, e a música volta.',
        hearFail: 'Silêncio, e então o baque e o sino.'
      },
      chase: {
        title: 'Perseguição',
        lead: 'Há algo atrás deles. Escolha a que distância.',
        distances: { 5: 'Distante', 4: 'Vantagem', 3: 'Em rota', 2: 'Perto', 1: 'Na nuca' },
        place: 'Onde é a perseguição',
        places: { foot: 'A pé', vehicle: 'De carro', underground: 'No subterrâneo', cosmic: 'No cósmico' },
        bpm: '{bpm} BPM',
        distance: 'Distância {distance}',
        escaped: 'Escaparam',
        caught: 'Foram pegos',
        hear: 'A trilha corre a {bpm} batidas por minuto. Com fones, quem persegue dá voltas em você.',
        hearEscaped: 'O fôlego se espaça, até um último suspiro.',
        hearCaught: 'Ele os alcançou.'
      },
      note: 'Os efeitos são gravações do app, feitas com sons em domínio público. Só a valsa é sintetizada. Nada é enviado.',
      keysHint: 'Com o lampião aceso, as teclas mostradas nos botões funcionam como no app.'
    },
    pillars: {
      title: 'O que ele faz enquanto você narra',
      live: {
        text: 'Este é o Ao Vivo, a tela da sessão: a Sanidade à esquerda, os sons no meio e a tensão à direita. Com os atalhos, dá para conduzir tudo no escuro.',
        label: 'Partes da tela',
        stops: {
          all: { title: 'A tela toda', text: 'Tudo o que a sessão pede, em uma tela só. Escolha uma parte para chegar perto.' },
          sanity: { title: 'Sanidade', text: 'Diga quem perdeu e quanto, em dois toques. O som segue a média do grupo.' },
          sounds: { title: 'Sons', text: 'As cenas ficam em F1 a F9, e os nove primeiros efeitos, nas teclas de 1 a 9.' },
          tension: { title: 'Tensão', text: 'Q, W e E mudam o nível da tensão. V corta tudo na hora.' },
          voice: { title: 'Voz', text: 'Abra o microfone e fale com a voz escolhida. Aqui, a de um Profundo.' }
        },
        alt: 'A tela Ao Vivo do app, com três investigadores, cenas, ambientes e efeitos, e o Mythos Meter no nível III'
      },
      sanity: {
        title: 'As regras da loucura, no som',
        text: 'O Tenebrisona conhece as regras de Sanidade da 7ª edição. Você clica na perda, e ele acompanha o teste de INT, o total do dia e a média do grupo. Conforme a mesa enlouquece, a música desafina, salta e afunda.',
        points: [
          'Os 10 surtos de loucura da Tabela VII: cada um tem o seu golpe de abertura e o que vem depois, no ritmo dele, até você encerrar.',
          'Sussurros privados: o jogador lê um QR Code, e só o fone dele ouve as vozes.',
          'Funciona no Wi-Fi de casa e, pelo Foundry VTT, para quem joga on-line.'
        ],
        bouts: {
          title: 'Ouça os dez surtos da Tabela VII',
          names: {
            amnesia: { name: 'Amnésia', heard: 'Uma caixinha de música perde a corda, e a sala afunda.' },
            psychosomatic: { name: 'Deficiência psicossomática', heard: 'O peito chia, e o coração corre.' },
            violence: { name: 'Violência', heard: 'Uma cadeira quebra, e alguém afia uma lâmina.' },
            paranoia: { name: 'Paranoia', heard: 'Uma porta se abre sozinha, e há botas atrás dela.' },
            significant: { name: 'Pessoa significativa', heard: 'Alguém que você conhece está chorando.' },
            faint: { name: 'Desmaio', heard: 'Um corpo cai uma vez. Depois, só fôlego e coração.' },
            flee: { name: 'Fuga em pânico', heard: 'Pés correndo, e nenhum ar.' },
            hysteria: { name: 'Histeria', heard: 'Um vidro quebra, e a risada não acaba.' },
            phobia: { name: 'Fobia', heard: 'Um arco raspa numa corda quebrada, e algo arranha a madeira.' },
            mania: { name: 'Mania', heard: 'O relógio não para, e a caneta também não.' }
          }
        },
        whispers: {
          label: 'De quem é o fone que você põe',
          start: 'Alguém nesta mesa ouve vozes. Ponha o fone de cada um e descubra quem.',
          calm: '{name}: só a música. Tente outro fone.',
          calmAfter: '{name}: só a música, sem desconfiar de nada.',
          found: '{name} ouve os sussurros. O resto da mesa só ouve a música.',
          stop: 'Tirar o fone',
          again: 'Jogar de novo'
        }
      },
      scenes: {
        title: 'Cenas que reagem sem corte',
        text: 'Traga o violoncelo, o coro e os tambores em camadas separadas. Elas começam juntas e seguem no mesmo passo, e o Mythos Meter abre e fecha cada uma. Quando a cena muda, a música espera o compasso e passa para o outro tom sem choque.',
        points: [
          'Camadas verticais por nível de tensão, com ambientes e stings próprios.',
          'Transições no compasso, com volume constante, que levam o tom em conta.',
          'Cenas em sequência também: uma porta, um silêncio, um grito, em um só botão.'
        ],
        score: {
          hear: 'Ouvir a cena',
          stop: 'Parar',
          layers: { cello: 'Violoncelo', choir: 'Coro', drums: 'Tambores' },
          open: 'aberta',
          closed: 'fechada'
        }
      },
      chase: {
        title: 'Um maestro para a perseguição',
        text: 'As perseguições do capítulo 7 têm locais, obstáculos e dados, e não sobra tempo para uma playlist. Diga a que distância está quem persegue: a trilha acelera, chega perto e dá voltas nos fones.',
        points: [
          'Cinco distâncias, de 108 a 172 batidas por minuto.',
          'Quatro terrenos, cada um com as suas gravações: a pé, veículo de 1920, subterrâneo e cósmico.',
          'Se escaparem, um suspiro, um violoncelo, e voltam a música e a tensão de antes.'
        ],
        hint: 'Toque em uma distância para ouvi-la. Com fones, fica pior.'
      },
      voice: {
        title: 'A sua voz, e o que fala por ela',
        text: 'Abra o microfone como um Profundo, como Nyarlathotep ou por um rádio de 1920. A música baixa enquanto você fala, e a sua voz chega à mesa sempre no mesmo nível, em torno de −18 LUFS.',
        points: [
          'Duas saídas: a mesa ouve o monstro, e o seu fone não devolve a sua voz.',
          'Um Criador de Vozes com tom, garganta, bolhas, eco, chiado de rádio e gravação de teste.',
          'Um bot seu do Discord toca a sessão no canal de voz, sem cabo virtual.'
        ],
        link: 'Vozes prontas para importar'
      },
      liber: {
        title: 'Liber Azathoth, a biblioteca',
        text: 'Cada som da campanha tem uma ficha, com época, tom, andamento e marcadores. Dê a ele uma capa de coleções em domínio público e ache-o por qualquer palavra. Os seus arquivos nunca mudam: corte e volume são só anotações na margem.',
        points: [
          'Acústicas de gramofone, telefone e atrás da porta, aplicadas só na hora de tocar.',
          'Três horas de chuva abrem em 3 a 9 milissegundos, até do meio.',
          'Busca em português ou inglês, por título, nota, tom ou andamento.'
        ],
        alt: 'A biblioteca do Liber Azathoth, com capa, andamento e tom de cada som',
        rooms: {
          title: 'De onde vem esta valsa?',
          low: 'Grave',
          high: 'Agudo',
          names: { original: 'Original', gramophone: 'Gramofone', telephone: 'Telefone', door: 'Atrás da porta' },
          hear: {
            original: 'O arquivo como ele é.',
            gramophone: 'Só o meio passa pela corneta.',
            telephone: 'Fina e distante, como uma ligação de Arkham.',
            door: 'A madeira deixa passar só os graves.'
          },
          play: 'Ouvir a valsa',
          stop: 'Parar'
        }
      },
      foundry: {
        title: 'Uma ponte para o Foundry VTT',
        logo: 'Foundry Virtual Tabletop, conteúdo da comunidade',
        text: 'O que acontece no seu mapa e nas fichas do CoC7 dispara o som da mesa, e os sussurros privados voltam para o navegador do jogador certo. Experimente aqui: cada ação toca o que o app tocaria.',
        bridge: {
          map: 'Mapa de uma casa antiga no Foundry VTT: uma biblioteca, uma porta e um poço na sala ao lado, com três tokens',
          hint: 'Escolha uma ação para ver no mapa e ouvir.',
          heard: 'No Tenebrisona',
          stop: 'Parar',
          region: {
            name: 'Região: sussurro',
            do: 'Levar Armitage até o poço',
            undo: 'Trazer Armitage de volta',
            why: 'Uma Região do mapa dispara um som quando um token entra, sai ou começa o turno nela.',
            heard: 'Só o fone de Armitage ouve as vozes. Os outros continuam na valsa.',
            left: 'Armitage saiu da Região, e as vozes sumiram.'
          },
          loss: {
            do: 'Marcar uma perda de {loss} na ficha',
            undo: 'Devolver a Sanidade',
            why: 'A carta do chat confirma o que foi enviado e reenvia o surto com outro som.',
            sanity: 'Sanidade',
            sent: '✓ Perda enviada ao Tenebrisona'
          },
          macro: {
            do: 'Clicar na macro do Mythos III',
            undo: 'Clicar na macro de novo',
            why: 'Arraste Cenas, efeitos, playlists e loops do console do Guardião para a barra de macros ou para um diário.',
            heard: 'O drone e o coração entram por baixo da música.',
            left: 'A tensão baixa, e só a música fica.'
          }
        },
        more: 'O módulo é gratuito, para o Foundry VTT 12 a 14, e o próprio app o exporta. As Regiões pedem a versão 13. A ponte só escuta dentro do seu computador, com um token.',
        link: 'Como conectar',
        unofficial: 'Módulo da comunidade. O Foundry Virtual Tabletop é da Foundry Gaming, LLC, que não participa do Tenebrisona nem o endossa.'
      }
    },
    faq: {
      more: 'Ficou outra dúvida? Pergunte à comunidade',
      title: 'Antes que você pergunte',
      items: [
        { question: 'Uso meus próprios arquivos MP3, WAV, FLAC ou OGG, ou preciso baixar pacotes?', answer: 'Os seus próprios arquivos. Traga MP3, WAV, FLAC, OGG, Opus, M4A, AAC ou WebM para a biblioteca, e os originais nunca mudam. Nenhum pacote é obrigatório: o app também traz sussurros, drones, batimentos e outros efeitos, então ele toca até com a biblioteca vazia.' },
        { question: 'Consome muita RAM ou CPU junto com o Foundry VTT e o Discord?', answer: 'Ele foi feito para dividir o computador. Músicas e ambientes longos são lidos do disco em partes, em vez de abertos inteiros na memória, e só os efeitos curtos ficam carregados. Não publicamos uma medição de RAM ou CPU, porque isso depende da cena e do computador, então experimente com o seu Foundry e o seu Discord abertos antes da sessão.' },
        { question: 'É gratuito mesmo? Exige conta ou internet, ou coleta dados?', answer: 'Sim, é gratuito e de código aberto, sob a licença Apache 2.0, sem versão paga. Não há conta nem coleta de dados, e as suas campanhas ficam no seu computador. A internet só é necessária para o que depende dela: o Discord, a busca de capas, os sons trazidos de um link e as versões novas.' },
        { question: 'Funciona em outros RPGs, como Delta Green, Vaesen, Ordem Paranormal, Kult ou Alien?', answer: 'Sim, para o som. A biblioteca, as cenas, os níveis de tensão, a perseguição e as vozes não dependem de regra nenhuma. O que é específico de Call of Cthulhu 7ª edição é o controle de Sanidade, com os surtos de loucura, e a leitura automática das fichas no Foundry, que precisa do sistema CoC7.' },
        { question: 'Serve para mesa presencial ou on-line?', answer: 'Para as duas. Na presencial, a mesa ouve uma saída e o Guardião pode escutar outra, e os sussurros privados chegam aos celulares dos jogadores pelo Wi-Fi. Na on-line, um bot seu do Discord toca a sessão no canal de voz, e o módulo do Foundry VTT leva os sussurros a cada jogador.' }
      ]
    },
    closing: {
      title: 'A mesa está esperando',
      text: 'É gratuito, e vai continuar assim. Se assustar os seus jogadores, conte para a gente.',
      community: 'Entrar na comunidade',
      manual: 'Ler o manual'
    }
  },

  shot: { enlarge: 'Ampliar a imagem', view: 'Imagem ampliada', close: 'Fechar' },

  copy: { copy: 'Copiar', copied: 'Copiado', hash: 'Copiar o SHA-256 de {name}' },

  voicePreview: {
    line: 'Uma luz raiou súbito pelas fisgas da porta. A porta abriu-se. Entrou uma mulher vestida de negro.',
    source: 'De “Noite na Taverna”, de Álvares de Azevedo (1855). Leitura de Thiago para o LibriVox, em domínio público.',
    choose: 'Quem fala através dela',
    label: 'Prévia da voz',
    hear: 'Ouvir voz',
    stop: 'Parar',
    clean: 'Voz limpa',
    changed: 'Transformada',
    failed: 'O navegador não deixou o som começar. Tente mais uma vez.'
  },

  downloadPage: {
    title: 'Leve o grimório para casa',
    lead: 'Gratuito, sem conta e sem versão paga. Tudo roda no seu computador.',
    tableCaption: 'Pacotes da versão {version}',
    columns: { system: 'Sistema', file: 'Arquivo', size: 'Tamanho', hash: 'SHA-256' },
    kinds: {
      'windows-installer': { name: 'Windows, instalador', detail: 'Põe o app no menu Iniciar' },
      'windows-portable': { name: 'Windows, portátil', detail: 'Um arquivo só, sem instalar' },
      'linux-appimage': { name: 'Linux, AppImage', detail: 'Experimental: ainda não testado à mão' }
    },
    mac: { name: 'macOS', detail: 'Sem pacote oficial. Rode pelo código-fonte' },
    source: { name: 'Código-fonte', detail: 'Qualquer sistema com Node.js 24' },
    get: 'Baixar',
    howTo: 'Ver como',
    sums: 'Todos os hashes, em SHA256SUMS.txt',
    noHash: 'Em SHA256SUMS.txt',
    unknownTitle: 'O GitHub não respondeu',
    unknown: 'Os tamanhos e os hashes vêm de lá, e não deu para ler agora. Os instaladores estão na página de lançamentos.',
    emptyTitle: 'O primeiro instalador ainda não saiu',
    empty: 'Nada foi publicado nos lançamentos até agora, então não há arquivo nem hash para mostrar. Hoje o app roda pelo código-fonte, em quatro comandos:',
    comingTitle: 'O que vem com a primeira versão',
    comingLead: 'Estes pacotes aparecem aqui, com tamanho e SHA-256, assim que a versão for publicada:',
    requirementsFirst: 'O que é preciso antes dos comandos',
    releases: 'Abrir os lançamentos no GitHub',
    installTitle: 'Instalar e atualizar',
    install: {
      windows: {
        title: 'No Windows',
        steps: [
          'Baixe o instalador acima. Se preferir não instalar nada, leve a versão portátil.',
          'Compare o SHA-256, com o comando abaixo. Ele precisa ser igual ao publicado.',
          'Abra o arquivo. Se o SmartScreen mostrar um aviso, escolha “Mais informações” e depois “Executar assim mesmo”.',
          'A partir da versão 0.3.0, o app instalado avisa quando há versão nova e se atualiza quando você pede. Em uma mais antiga, ou na versão portátil, baixe a nova aqui. As suas campanhas ficam, e o banco ganha uma cópia antes de cada mudança de formato.'
        ]
      },
      linux: {
        title: 'No Linux',
        steps: [
          'Baixe o AppImage acima.',
          'Torne-o executável e abra-o, com os comandos abaixo.',
          'A partir da versão 0.3.0, o app avisa quando há versão nova e se atualiza quando você pede. Em uma mais antiga, troque o arquivo pelo novo.'
        ]
      }
    },
    requirementsTitle: 'O que o computador precisa ter',
    requirements: [
      ['Sistema', 'O Windows 11 de 64 bits é onde ele é desenvolvido e testado. O Linux é experimental.'],
      ['Tela', '800 × 600 ou maior. Foi desenhado para um notebook ao lado do escudo do Guardião.'],
      ['Som', 'Uma saída basta. Com duas, o Guardião escuta um som antes da mesa.'],
      ['Internet', 'Não é preciso para jogar. Só para o Discord, as capas, o que se baixa de um link e as versões novas.']
    ],
    sourceTitle: 'Rodar pelo código-fonte',
    sourceLead: 'Você precisa do {git} e do {node} 24.15 ou mais novo, da linha 24. Depois:',
    sourceNote: 'A primeira vez baixa o Electron e pode levar alguns minutos. Para montar um pacote para o seu sistema, rode o comando dele:',
    foundryTitle: 'Módulo para o Foundry VTT',
    foundry: 'O módulo vem dentro do app: ligue a ponte nas Configurações e escolha “Exportar módulo Foundry VTT”. O código e o guia completo estão no GitHub.',
    foundryLink: 'Abrir o módulo no GitHub',
    foundryDocs: 'Ler como conectar'
  },

  packsPage: {
    title: 'Packs e vozes',
    lead: 'Vozes para os monstros e sons para as salas, livres para usar na sua mesa e para mudar.',
    submit: 'Enviar seu pack ou voz da comunidade',
    voicesTitle: 'Vozes prontas para importar',
    voicesLead: 'Baixe o arquivo e abra Liber Azathoth > Criador de Vozes > Importar voz. Lá, tudo pode ser ajustado.',
    voicePreviewNote: 'Cada prévia é uma leitura de verdade, “{line}”, pelos mesmos efeitos do app. {source}',
    downloadVoice: 'Baixar voz',
    dials: {
      pitch_semitones: 'Tom',
      formant_shift: 'Garganta',
      distortion_drive: 'Rosnado',
      echo_feedback: 'Eco',
      reverb_mix: 'Cripta',
      radio_mix: 'Rádio',
      bubble_depth: 'Bolhas',
      stereo_spread: 'Duas bocas'
    },
    acting: 'Como falar',
    audioTitle: 'Packs de som',
    preparing: 'Em preparação',
    listen: 'Ouvir um esboço',
    stopListening: 'Parar',
    previewNote: 'O esboço usa os sons que vêm com o app. Não é uma gravação do pack.',
    license: 'Licença',
    credits: 'De',
    openPack: 'Abrir o pack',
    followPack: 'Acompanhar o pack',
    submitTitle: 'Traga o seu para a mesa',
    submitSteps: [
      'No app, exporte a voz pelo Criador de Vozes, ou reúna os sons do seu pack.',
      'Confira a licença. Para sons, pedimos CC0 ou CC BY, com a origem de cada arquivo. Gravações de filmes, jogos e discos comerciais não podem entrar.',
      'Abra o formulário abaixo, responda às perguntas e anexe o arquivo. Se você conhece Git, um pull request também serve.'
    ],
    submitGuide: 'Guia para pull requests',
    submissionTitle: 'Pack ou voz da comunidade: ',
    submissionBody: '### O que é?\nUma voz ou um pack de sons? Conte para que serve na mesa.\n\n### Licença\nCC0 ou CC BY 4.0. Escreva a origem e o autor de cada arquivo.\n\n### Créditos\nComo você quer que o seu nome apareça?\n\n### Arquivo\nArraste o .json da voz (dentro de um .zip) para cá, ou cole o link do pack.\n\n- [ ] Fui eu que fiz, ou a licença permite compartilhar.\n- [ ] Não há gravação de filme, jogo ou disco comercial, nem texto de livro de regras.\n'
  },

  docsPage: {
    title: 'O manual do Guardião',
    lead: 'Capítulos curtos, para ler antes da sessão. Comece pelo primeiro.',
    navLabel: 'Capítulos',
    onThisPage: 'Nesta página',
    position: 'Capítulos do Manual ({at} de {total})',
    filter: 'Filtrar os capítulos',
    filterHint: 'Título, assunto ou palavra-chave',
    filterCount: 'Capítulos encontrados: {count}',
    filterEmpty: 'Nenhum capítulo fala disso. Tente outra palavra, ou pergunte à comunidade.',
    previous: 'Capítulo anterior',
    next: 'Próximo capítulo',
    edit: 'Melhorar esta página no GitHub',
    all: 'Todos os capítulos',
    keys: { label: 'Teclado para ensaiar os atalhos', hint: 'Ensaie aqui: aperte uma tecla e veja o que ela faz na sessão.' }
  },

  communityPage: {
    title: 'Em volta da mesa',
    lead: 'O Tenebrisona é feito às claras, por quem mestra. Pergunte, sugira, discorde.',
    doors: {
      question: { title: 'Fazer uma pergunta', text: 'Instalação, placa de som, regras. Nenhuma dúvida é pequena demais.' },
      idea: { title: 'Sugerir uma ideia', text: 'O que fez falta na sua última sessão?' },
      show: { title: 'Mostrar a sua mesa', text: 'Packs, vozes e histórias de quem não voltou.' },
      bug: { title: 'Relatar um problema', text: 'Com um formulário guiado, em português ou inglês.' },
      discord: { title: 'Sentar com a gente', text: 'O nosso servidor no Discord, com vozes, relatos e playtests.' }
    },
    boardTitle: 'O que a mesa pede',
    ideasTitle: 'Ideias mais votadas',
    ideasEmpty: 'Nenhuma ideia está aberta ainda. A primeira fica no topo.',
    ideasAction: 'Sugerir a primeira',
    voteHint: 'Para votar, abra a ideia e reaja com o polegar para cima.',
    helpTitle: 'Trabalho para mãos novas',
    helpEmpty: 'Nenhuma tarefa está marcada para quem chega agora. O guia de contribuição mostra outros jeitos de ajudar.',
    helpAction: 'Ler o guia',
    votes: '{count} votos',
    comments: '{count} comentários',
    talkTitle: 'Conversa',
    talkLead: 'As mensagens ficam no GitHub Discussions, então é preciso uma conta do GitHub para escrever. Para ler, não.',
    talkClosedTitle: 'A conversa está no GitHub',
    talkClosed: 'Os comentários ainda não aparecem nesta página. Enquanto isso, tudo acontece nas Discussions do projeto.',
    talkOpen: 'Abrir as Discussions',
    noScript: 'Os comentários precisam de JavaScript.'
  },

  changelogPage: {
    title: 'Mudanças',
    lead: 'O que mudou em cada versão, escrito para quem fica atrás do escudo.',
    rss: 'Acompanhar por RSS',
    unreleased: 'Ainda não lançado',
    published: 'Publicada em {date}',
    inDevelopment: 'Em desenvolvimento, sem instalador publicado',
    onGitHub: 'Ver no GitHub',
    fullHistory: 'Todos os lançamentos no GitHub'
  },

  legalPages: {
    updated: 'Última mudança em {date}',
    onThisPage: 'Nesta página',
    links: {
      discussions: 'Discussions do GitHub',
      organization: 'organização Tenebrisona no GitHub',
      license: 'Licença Apache 2.0',
      conduct: 'Código de Conduta',
      policy: 'Política de Material de Fãs',
      privacy: 'política de privacidade',
      discordPrivacy: 'política de privacidade do Discord',
      discordTerms: 'termos do Discord',
      githubPrivacy: 'declaração de privacidade do GitHub',
      cloudflarePrivacy: 'política de privacidade da Cloudflare'
    }
  },

  privacyPage: {
    title: 'Privacidade',
    lead: 'O que fica com você, o que sai do seu computador e o que o Arquivista anota.',
    sections: {
      short: {
        title: 'Em resumo',
        text: [
          'O Tenebrisona é um projeto gratuito, feito por voluntários. Não tem contas, anúncios nem telemetria, não vende dados e não traça o perfil de ninguém.',
          'Três coisas têm este nome, e cada uma trata os dados do seu jeito: o app, este site e o bot do nosso servidor no Discord.'
        ]
      },
      app: {
        title: 'O app para computador',
        text: [
          'O app roda no computador do Guardião. Investigações, fichas, sons e ajustes ficam ali, em um banco de dados local e em arquivos comuns. Não temos um servidor que os receba, e não podemos vê-los.',
          'A internet só entra no que você usa, com uma exceção: ao abrir, o app instalado pergunta ao GitHub o número da última versão. Dá para desligar isso em Configurações. Uma versão nova só é baixada, também do GitHub, quando você pede. A busca de capas envia palavras do título de um som a catálogos públicos de imagens e de música. Importar de um link acessa o site daquele link. O seu próprio bot do Discord fala com o Discord. Os Fones da Mesa e a ponte com o Foundry VTT funcionam entre os aparelhos da sua mesa.',
          'Os tokens que você cola, como o do seu próprio bot do Discord, ficam no seu computador, cifrados pelo sistema operacional. Em um sistema que não oferece essa cifra, ficam no banco de dados local sem ela.',
          'Para apagar tudo, remova o app e a pasta de dados dele.'
        ]
      },
      site: {
        title: 'Este site',
        text: [
          'O tenebrisona.com é um conjunto de páginas estáticas. Não usa cookies de rastreamento, anúncios nem medição de visitas. O seu navegador guarda duas coisas para si: o idioma que você escolheu e, até você fechar a aba, uma cópia de listas públicas do GitHub.',
          'Quem entrega as páginas é a Cloudflare, que para isso trata o seu endereço IP, conforme a {cloudflarePrivacy}. Algumas páginas pedem ao GitHub a última versão e as ideias abertas, e o GitHub vê esse pedido.',
          'Os comentários da página da comunidade são Discussions do GitHub, mostradas pelo Giscus. Para escrever, você entra com a sua conta do GitHub, e o que escrever fica público lá, conforme a {githubPrivacy}.'
        ]
      },
      bot: {
        title: 'Tenebrisona Archivist, no Discord',
        text: [
          'Quando você usa um comando ou um botão, o Discord envia ao bot o seu ID de usuário, o seu idioma e o que você preencheu. O bot usa isso para responder, e não guarda histórico de comandos nem de dados rolados.',
          'Fora do nosso servidor da comunidade, é só isso que ele faz. Ele ignora, e não guarda, o que mais o Discord lhe conta sobre pessoas, cargos e canais de outros servidores.',
          'No nosso servidor, ele também entrega os cargos que você escolhe, recebe as postagens novas dos fóruns e anota as chegadas em um canal de registro, com o nome e o ID de quem entrou. Quando um relato recebe cinco velas, o bot lê aquela mensagem e publica um trecho de até 600 caracteres, com a autoria e um link, no Arquivo Selado. Quando a equipe aprova uma criação, o bot lê aquela postagem e o arquivo dela, e a anuncia com o nome de quem a fez.',
          'Nos fóruns, ele confere quem respondeu a cada postagem aberta, para avisar a equipe, perguntar se foi resolvida e fechar as que ficaram paradas. Se você denuncia uma mensagem, a equipe recebe, em um canal reservado, o link dela, quem a escreveu e quem denunciou.',
          'A memória dele é um arquivo pequeno. Guarda os IDs das mensagens já seladas e das criações já aprovadas, os IDs e as datas das postagens que acompanha, os links do resumo da semana e marcadores do que ele já contou do GitHub. Enquanto uma mesa aberta com /table está de pé, guarda também o que foi escrito no cartão e os IDs do Guardião e dos jogadores. De uma denúncia, guarda o ID da mensagem e o de quem a fez, para não repeti-la. Não guarda nomes nem textos de mensagens da conversa.',
          'Não vendemos esses dados, não traçamos perfis com eles e não os compartilhamos com ninguém. As mensagens em si ficam no Discord, conforme a {discordPrivacy}.'
        ]
      },
      rights: {
        title: 'Pedir uma remoção',
        text: [
          'Você pode perguntar o que o bot guarda sobre você, ou pedir que a gente remova um ID, um registro de chegada, um trecho ou um anúncio. Apagar a sua mensagem original não apaga o trecho, então nos avise.',
          'Escreva para a equipe no nosso servidor do Discord, ou abra uma conversa nas {discussions}. Elas são públicas: diga só o necessário, sem dados pessoais. Quem faz o projeto está na {organization}.'
        ]
      },
      changes: {
        title: 'Quando esta página muda',
        text: ['A data no topo muda junto, e todas as versões anteriores ficam no histórico público deste site no GitHub.']
      }
    }
  },

  termsPage: {
    title: 'Termos',
    lead: 'O que você pode esperar do Tenebrisona, e o que a mesa espera de você.',
    sections: {
      about: {
        title: 'O que estes termos cobrem',
        text: ['O app Tenebrisona, este site, os espaços da comunidade do projeto e o bot Tenebrisona Archivist no Discord. Ao usar um deles, você concorda com o que está aqui. Se não concorda, não use.']
      },
      software: {
        title: 'O programa',
        text: [
          'O código é livre e aberto, sob a {license}. Você pode usar, estudar, mudar e compartilhar, como diz a licença. Se um dia esta página e a licença discordarem sobre o código, vale a licença.',
          'Ele é oferecido no estado em que se encontra, sem garantias de nenhum tipo. É feito por voluntários, e pode falhar no meio de uma sessão. Mantenha uma cópia do que é importante para você. Até onde a lei permite, o projeto não responde por danos causados pelo uso.'
        ]
      },
      bot: {
        title: 'O Arquivista no Discord',
        text: [
          'O bot rola dados, sugere vozes e ajuda você a se achar no app. É gratuito, e pode parar, mudar ou perder um comando sem aviso.',
          'Não o use para perturbar outras pessoas, para tentar quebrá-lo ou para driblar as regras de um servidor. Nesses casos, podemos bloquear o uso. Os {discordTerms} também valem para tudo o que acontece lá.',
          'O que o bot faz com os seus dados está na {privacy}.'
        ]
      },
      community: {
        title: 'Em volta da mesa',
        text: [
          'O horror fica na ficção. Trate as pessoas com respeito: assédio, ódio e spam não têm lugar aqui, e a equipe pode remover mensagens e pessoas. O {conduct} vale em todos os espaços do projeto.'
        ]
      },
      creations: {
        title: 'Packs e vozes que você compartilha',
        text: [
          'Compartilhe só o que você fez, ou o que pode compartilhar, sob CC0 ou CC BY 4.0. Diga qual é a licença, e dê a autoria e a origem de cada arquivo de áudio.',
          'Não envie áudio de filmes, jogos ou discos comerciais, material pirateado nem texto dos livros de regras. Removemos o que quebra essa regra.',
          'O que você faz continua sendo seu. A licença que você escolhe é o que permite a outras mesas usar. Se algo seu foi publicado aqui sem permissão, avise nas {discussions}, e nós tiramos do ar.'
        ]
      },
      chaosium: {
        title: 'Call of Cthulhu e Chaosium',
        text: [
          'O Tenebrisona é material de fã. Call of Cthulhu é marca registrada da Chaosium Inc., e a usamos conforme a {policy} dela. A Chaosium não publica, não endossa nem aprova especificamente este projeto.',
          'O projeto não cobra por nada e não substitui os livros. Para jogar, você precisa das regras do jogo, que são vendidas pela Chaosium.'
        ]
      },
      changes: {
        title: 'Quando estes termos mudam',
        text: ['A data no topo muda junto, e todas as versões anteriores ficam no histórico público deste site no GitHub. Perguntas são bem-vindas nas {discussions}.']
      }
    }
  },

  notFound: {
    title: 'Esta página foi arrancada',
    text: 'Talvez o endereço esteja errado, ou talvez alguém não quisesse que você a lesse.',
    home: 'Voltar à capa'
  },

  rss: { title: 'Lançamentos do Tenebrisona', description: 'Novas versões do Tenebrisona, o soundboard gratuito para Call of Cthulhu.' }
}
