# Mudanças

Formato do [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), com [versões semânticas](https://semver.org/lang/pt-BR/).

## [0.1.0]

### Na mesa
- Investigações com os seus investigadores, em dois modos: Preparo, para montar a noite, e Ao Vivo, com tudo o que a cena usa em uma tela só.
- Sanidade do grupo, surtos que duram até o Guardião encerrar e cicatrizes que mudam o som, com desfazer a última perda.
- Sons do app gravados, no lugar dos sintetizados: 25 sons base, 36 stings que se revezam nos surtos e nas perdas de Sanidade, e um nível III do Mito só com coração e ambiência.
- Medidor do Mito em três níveis, Vácuo e suspense ao forçar uma rolagem.
- Perseguições: uma trilha que acelera e se aproxima conforme a distância, em quatro terrenos, e devolve a música e a tensão de antes quando os investigadores escapam.
- Voz do Guardião transformada ao vivo em cinco vozes, entre elas um rádio de 1920, com a música baixando enquanto ele fala.
- Linha do tempo da sessão, com exportação em Markdown e JSON.
- Saída da mesa e fone do Guardião em aparelhos diferentes, com volumes separados e sem a própria voz de volta, além da escolha do microfone.
- Transmissão direta no Discord: um bot seu entra no canal de voz e toca a trilha, os efeitos e as falas em estéreo, sem cabo virtual. Tem volume próprio, pode levar a sua voz transformada e pode silenciar a mesa enquanto transmite.
- Fones da Mesa: cada jogador lê um QR Code com o celular e ouve só ele os surtos e sussurros do seu investigador. Funciona com a tela apagada. O celular toca os mesmos sons da mesa, com o mesmo tratamento. Se ele cair, o som volta para a mesa.
- Integração com o Foundry VTT (CoC7) e outros VTTs neste computador: Sanidade, rolagens forçadas, tensão, combate e cenas chegam ao app como um clique do Guardião. O elenco pode ser importado de lá, e surtos privados e sussurros tocam só no navegador do dono do personagem.
- Troca de música no compasso, com volume constante e um véu entre os tons que não combinam, nas cenas, nos loops e nas playlists.
- Submix: volumes separados para a música, o ambiente e os efeitos da sessão, com silenciar um a um. O Modo Diálogo, na tecla L, baixa só a música enquanto os investigadores conversam.
- Sons que se movem em volta da cabeça, para quem ouve com fones: atravessam pelas costas, rondam, chegam pela nuca, fogem para o escuro ou passam pelo teto. Vale para efeitos, falas, ambientes, surtos e stings das cenas, também no celular dos jogadores. Na perseguição, quem persegue vem por trás.
- Capas dos sons no fundo dos botões de efeitos, loops, playlists e cenas, no Preparo e no Ao Vivo.
- Um anel de luz na borda dos botões mostra quanto falta para o efeito ou a faixa acabar, e em que ponto do ciclo está cada loop.

### Liber Azathoth
- Biblioteca de sons com corte, volume, marcadores, BPM e tom; os arquivos originais nunca mudam.
- Busca que acha pelo título, tags, notas, andamento e tom, em português ou inglês, com o título primeiro; filtros, ordenação e Ctrl+F.
- Prévia de cada som na própria lista, seleção de vários sons e mudanças em lote: tipo, época, tags, coleção, favorito, volume e capas.
- Ficha do Grimório: título, notas, época, intensidade e campos próprios de músicas, ambientes, efeitos e falas, além de coleções.
- Importação que detecta o tipo, lê artista, álbum, andamento e tom do arquivo, e baixa de um link com o yt-dlp do computador.
- Nivelamento de volume por LUFS, introdução que não se repete no loop e cinco acústicas prontas, como "Atrás da Porta" e "Gramofone 1925", com eco de pedra e o chiado de um aparelho antigo para usar em qualquer som.
- Músicas e ambientes de horas começam na hora, também do meio do arquivo.
- Pacote de Sistema: leva para outro computador os efeitos, os surtos, os áudios e as vozes.
- Playlists e cenas, para tocar vários passos com um só botão. As playlists mostram como as faixas combinam, ordenam-se por harmonia e guardam o tempo da transição.
- Efeitos Nativos: os sons do app aceitam ajustes, arquivos próprios ou um pacote inteiro, e ficam fora da biblioteca da campanha.
- Efeitos Psicológicos: choques de Sanidade e os 10 surtos, cada um com vários sons, intervalo sorteado e deformação da trilha, com prévia.
- Capas para os sons: do próprio arquivo, da pasta, da internet (acervos livres e museus), arrastadas ou coladas no editor.
- Fades, tom, filtro, posição e variação por disparo, sem mudar o arquivo.
- Criador de Vozes, com o chiado de rádio antigo em qualquer voz, gravação de teste, comparação com a voz limpa e nivelamento do volume.
- Arquivos movidos aparecem com aviso e podem ser localizados de novo, um a um ou por pasta.

### Aplicativo
- Tela inicial com uma abertura de terror cósmico, selos rúnicos, continuar a última investigação, música e tradução à mão.
- Telas internas com o mesmo latão e couro da tela inicial, e o console passa do menu para a barra sem saltos nem travar.
- Interface em português e inglês.
- Música no menu, sons dos botões e textura de época, cada um com o seu controle.
- Atalhos de teclado que podem pedir Alt ou ser desligados.
- Cópia de segurança do banco antes de cada atualização dele.
