/** Every visible text of the site, apart from the manual and the packs. `pt-br.ts` must have the same shape. */
export const en = {
  meta: {
    siteName: 'Tenebrisona',
    ogAlt: 'The word Tenebrisona under an eclipse that holds an open eye',
    home: {
      title: 'Tenebrisona: cosmic horror soundboard for Call of Cthulhu',
      description: 'Free, open-source soundboard, adaptive music and voice studio for Call of Cthulhu 7th Edition. When an investigator breaks, the music breaks with them.'
    },
    download: {
      title: 'Download Tenebrisona for Windows and Linux',
      description: 'Installers, SHA-256 hashes, requirements and step-by-step instructions for Tenebrisona, the free and open-source soundboard for Call of Cthulhu.'
    },
    packs: {
      title: 'Sound packs and voices for Tenebrisona',
      description: 'Free voices for the Tenebrisona voice changer, ready to import, and CC0 sound packs for your Call of Cthulhu table.'
    },
    docs: {
      title: 'Keeper’s manual for Tenebrisona',
      description: 'How to prepare a session, run it from the keyboard, connect Foundry VTT and Discord, and send private sounds to the players.'
    },
    community: {
      title: 'Tenebrisona community',
      description: 'Ask questions, vote on ideas and find open work in Tenebrisona, the free and open-source soundboard for Call of Cthulhu.'
    },
    changelog: {
      title: 'Tenebrisona changelog',
      description: 'What changed in each version of Tenebrisona, for Keepers.'
    },
    privacy: {
      title: 'Privacy · Tenebrisona',
      description: 'What the Tenebrisona app, this website and the Archivist bot on Discord do with your data, and how to ask for a removal.'
    },
    terms: {
      title: 'Terms · Tenebrisona',
      description: 'The terms of the Tenebrisona app, website, community and Discord bot: open license, shared creations and fan material.'
    },
    notFound: { title: 'Page not found · Tenebrisona', description: 'This page does not exist.' }
  },

  nav: {
    label: 'Main',
    skip: 'Skip to the content',
    home: 'Tenebrisona, home page',
    menu: 'Menu',
    download: 'Download',
    packs: 'Packs and voices',
    docs: 'Manual',
    community: 'Community',
    changelog: 'Changelog',
    github: 'Source code on GitHub',
    language: 'Language',
    english: 'English',
    portuguese: 'Português do Brasil'
  },

  suggestion: {
    label: 'Language suggestion',
    text: 'Este site também está em português.',
    accept: 'Ler em português',
    dismiss: 'Continuar em inglês'
  },

  footer: {
    navLabel: 'Footer',
    line: 'Made by Keepers, for Keepers. Free, with no account and no paid version.',
    organization: 'Tenebrisona on GitHub',
    siteSource: 'Code of this site',
    license: 'Apache License 2.0',
    rss: 'New versions by RSS',
    discord: 'Discord server',
    privacy: 'Privacy',
    terms: 'Terms',
    creditsTitle: 'Credits',
    credits: 'Icons by {gameIcons} (CC BY 3.0) and {phosphor} (MIT). Letters: Aon Cari Celtic by Cari Buziak, IM Fell English and Source Sans 3 (OFL).',
    legalTitle: 'Fan material notice',
    legal: 'This website uses trademarks and/or copyrights owned by Chaosium Inc/Moon Design Publications LLC, which are used under Chaosium Inc’s {policy}. We are expressly prohibited from charging you to use or access this content. This website is not published, endorsed, or specifically approved by Chaosium Inc. For more information about Chaosium Inc’s products, please visit {site}.',
    policy: 'Fan Material Policy'
  },

  download: {
    windows: 'Download for Windows',
    linux: 'Download for Linux',
    source: 'Run from the source code',
    see: 'See all downloads',
    follow: 'Follow the releases',
    version: 'Version {version}',
    preview: 'preview',
    unknown: 'GitHub did not answer just now. The installers are on the releases page.',
    none: 'The first installer is not out yet. Today the app runs from the source code, in four commands.',
    otherSystem: 'There is no package for this system. It runs from the source code.',
    onPhone: 'Tenebrisona runs on a Windows or Linux computer. Open this page there to download it.',
    hash: 'SHA-256',
    stars: 'GitHub stars: {count}',
    starsLabel: 'GitHub stars',
    downloads: '{count} downloads, updates not counted',
    free: '100% free and open source (Apache 2.0)',
    smartScreenTitle: 'Did Windows show a SmartScreen warning?',
    smartScreen: [
      'It can happen. SmartScreen warns about files that few people have downloaded, and the installer has no paid signature that names its publisher. The warning does not mean that a virus was found.',
      'Download only from this site or from GitHub, and compare the SHA-256 of the file with the published one. If they match, choose “More info” and then “Run anyway”.',
      'With Smart App Control on, Windows 11 may block the app without offering that choice. In that case you can run it from the source code.'
    ]
  },

  home: {
    hero: {
      subtitle: 'The sound grimoire on your table. You narrate, and it takes care of the dread.',
      tryIt: 'Try the horror now',
      kicker: 'Soundboard, adaptive music and voice studio for Call of Cthulhu 7th Edition, on Windows and Linux.'
    },
    descent: {
      title: 'When they break, the music breaks with them',
      text: 'Keep going down, and watch the Sanity of the group fall.',
      hear: 'Hear the fall',
      stop: 'Stop'
    },
    console: {
      title: 'Try the horror now',
      lead: 'A small table from the real app, with the same sounds, in your browser. Put on headphones.',
      light: 'Light the lantern',
      lightDetail: 'turns the sound on',
      unsupported: 'This browser cannot play the table. Any recent Chrome, Edge, Firefox or Safari can.',
      failed: 'The browser did not let the sound start. Try once more.',
      stop: 'Put out the lantern',
      volume: 'Volume',
      playing: 'Now playing:',
      mute: 'Mute',
      unmute: 'Sound on',
      floating: 'Sound of the mini-table',
      backToTable: 'Back to the table',
      listening: 'What you hear',
      off: 'The lantern is out.',
      bed: {
        title: 'On the gramophone',
        waltz: 'A 1920s waltz',
        cosmic: 'Restless ambience',
        none: 'Silence'
      },
      sanity: {
        title: 'Group Sanity',
        slider: 'Average Sanity of the group',
        average: 'Average {value}',
        stops: { normal: 'Clean', stressed: 'Shaken', broken: 'Broken', abyss: 'In the Abyss' },
        hear: {
          normal: 'The music as it was recorded.',
          stressed: 'The record warps a little, and an echo stays behind.',
          broken: 'The needle skips. Someone whispers between two notes.',
          abyss: 'The music sinks under water, and the whispers are inside your head.'
        }
      },
      mythos: {
        title: 'Mythos Meter',
        levels: ['Investigation', 'Omen', 'Encounter'],
        details: ['ambience only', 'low drone', 'heartbeat and drone'],
        level: 'Level {level}',
        vacuum: 'Vacuum',
        vacuumDetail: 'cuts everything at once',
        vacuumHear: 'Everything stopped in 50 milliseconds. Only the hum of an empty room is left.'
      },
      push: {
        title: 'Push the Roll',
        lead: 'The dice are in the air.',
        hold: 'Hold the tension',
        holding: 'Tension held',
        success: 'Success',
        fail: 'Disaster',
        hearHold: 'The music steps back, and a clock and a heart hurry until you decide.',
        hearSuccess: 'A chord resolves, someone breathes out, and the music comes back.',
        hearFail: 'Silence, and then the blow and the bell.'
      },
      chase: {
        title: 'Chase',
        lead: 'Something is behind them. Choose how far.',
        distances: { 5: 'Far', 4: 'Ahead', 3: 'On the trail', 2: 'Close', 1: 'At the heels' },
        place: 'Where the chase is',
        places: { foot: 'On foot', vehicle: 'By car', underground: 'Underground', cosmic: 'Cosmic' },
        bpm: '{bpm} BPM',
        distance: 'Distance {distance}',
        escaped: 'They escaped',
        caught: 'They were caught',
        hear: 'The score runs at {bpm} beats a minute. With headphones, the pursuer circles you.',
        hearEscaped: 'The breath slows down, until one last sigh.',
        hearCaught: 'It got them.'
      },
      note: 'The effects are recordings from the app, made from sounds in the public domain. Only the waltz is synthesized. Nothing is sent.',
      keysHint: 'With the lantern lit, the keys on the buttons work as they do in the app.'
    },
    pillars: {
      title: 'What it does while you narrate',
      live: {
        text: 'This is Live, the screen of the session: Sanity on the left, the sounds in the middle and the tension on the right. The shortcuts let you run it in the dark.',
        label: 'Parts of the screen',
        stops: {
          all: { title: 'The whole screen', text: 'All that a session asks for, on a single screen. Choose a part to come closer.' },
          sanity: { title: 'Sanity', text: 'Say who lost it and how much, in two taps. The sound follows the average of the group.' },
          sounds: { title: 'Sounds', text: 'The scenes are on F1 to F9, and the first nine effects on the keys 1 to 9.' },
          tension: { title: 'Tension', text: 'Q, W and E change the level of the tension. V cuts everything at once.' },
          voice: { title: 'Voice', text: 'Open the microphone and speak with the chosen voice. Here, that of a Deep One.' }
        },
        alt: 'The Live screen of the app, with three investigators, scenes, ambiences and effects, and the Mythos Meter at level III'
      },
      sanity: {
        title: 'The rules of madness, in the sound',
        text: 'Tenebrisona knows the Sanity rules of the 7th Edition. You click the loss, and it tracks the INT roll, the day’s total and the average of the group. As the table loses its mind, the music detunes, skips and sinks.',
        points: [
          'The 10 bouts of madness of Table VII: each has its opening blow and what comes after, at its own pace, until you end it.',
          'Private whispers: a player reads a QR code, and only their headphones hear the voices.',
          'It works on the Wi-Fi of the house, and through Foundry VTT for those who play online.'
        ],
        bouts: {
          title: 'Hear the ten bouts of Table VII',
          names: {
            amnesia: { name: 'Amnesia', heard: 'A music box runs down, and the room goes under water.' },
            psychosomatic: { name: 'Psychosomatic disability', heard: 'The chest wheezes, and the heart hurries.' },
            violence: { name: 'Violence', heard: 'A chair breaks, and somebody sharpens a blade.' },
            paranoia: { name: 'Paranoia', heard: 'A door opens by itself, and there are boots behind it.' },
            significant: { name: 'Significant person', heard: 'Somebody you know is crying.' },
            faint: { name: 'Faint', heard: 'A body falls once. Then, only breath and heart.' },
            flee: { name: 'Flee in panic', heard: 'Running feet, and no air.' },
            hysteria: { name: 'Hysteria', heard: 'Glass breaks, and the laughter does not end.' },
            phobia: { name: 'Phobia', heard: 'A bow scrapes a broken string, and something claws at the wood.' },
            mania: { name: 'Mania', heard: 'The clock does not stop, and neither does the pen.' }
          }
        },
        whispers: {
          label: 'Whose headphones you put on',
          start: 'Someone at this table hears voices. Put on the headphones of each one and find out who.',
          calm: '{name}: only the music. Try other headphones.',
          calmAfter: '{name}: only the music, suspecting nothing.',
          found: '{name} hears the whispers. The rest of the table hears only the music.',
          stop: 'Take them off',
          again: 'Play again'
        }
      },
      scenes: {
        title: 'Scenes that react without a cut',
        text: 'Bring the cello, the choir and the rain as separate layers. They start together and stay in step, and the Mythos Meter opens and closes each one. When the scene changes, the music waits for the bar and crosses to the next key without a clash.',
        points: [
          'Vertical stems by tension level, with ambiences and stings of their own.',
          'Crossfades on the bar, at a constant volume, that take the key into account.',
          'Sequential scenes too: a door, a silence, a scream, all from one button.'
        ],
        score: {
          hear: 'Hear the scene',
          stop: 'Stop',
          layers: { waltz: 'Waltz', drone: 'Low drone', heart: 'Heartbeat' },
          open: 'open',
          closed: 'closed'
        }
      },
      chase: {
        title: 'A conductor for the chase',
        text: 'Chapter 7 chases have locations, obstacles and dice, and no time left for a playlist. Say how close the pursuer is: the score speeds up, closes in and circles the headphones.',
        points: [
          'Five distances, from 108 to 172 beats a minute.',
          'Four terrains, each with its own recordings: on foot, 1920s vehicle, underground and cosmic.',
          'If they escape, a sigh, a cello, and the music and the tension from before come back.'
        ],
        hint: 'Touch a distance to hear it. It is worse with headphones.'
      },
      voice: {
        title: 'Your voice, and what speaks through it',
        text: 'Open the microphone as a Deep One, as Nyarlathotep or through a 1920 radio. The music goes down while you speak, and your voice reaches the table at an even level, around −18 LUFS.',
        points: [
          'Two outputs: the table hears the monster, and your headphones do not echo it back.',
          'A Voice Creator with pitch, throat, bubbles, echo, radio hiss and a test recording.',
          'A Discord bot of your own plays the session in the voice channel, with no virtual cable.'
        ],
        link: 'Voices ready to import'
      },
      liber: {
        title: 'Liber Azathoth, the library',
        text: 'Every sound of the campaign has a card, with its era, key, tempo and tags. Give it a cover from public domain collections and find it by any word. Your files are never changed: cuts and volume are only notes in the margin.',
        points: [
          'Gramophone, telephone and behind-the-door acoustics, applied only when it plays.',
          'Three hours of rain open in 3 to 9 milliseconds, even from the middle.',
          'Search in English or Portuguese, by title, note, key or tempo.'
        ],
        alt: 'The library of Liber Azathoth, with covers, tempo and key of each sound',
        rooms: {
          title: 'Where does this waltz come from?',
          low: 'Low',
          high: 'High',
          names: { original: 'Original', gramophone: 'Gramophone', telephone: 'Telephone', door: 'Behind the door' },
          hear: {
            original: 'The file as it is.',
            gramophone: 'Only the middle gets through the horn.',
            telephone: 'Thin and far away, like a call from Arkham.',
            door: 'The wood lets only the lows through.'
          },
          play: 'Hear the waltz',
          stop: 'Stop'
        }
      },
      foundry: {
        title: 'A bridge to Foundry VTT',
        logo: 'Foundry Virtual Tabletop, community content',
        text: 'What happens on your map and on the CoC7 sheets sets off the sound of the table, and the private whispers go back to the browser of the right player. Try it here: each action plays what the app would play.',
        bridge: {
          map: 'Map of an old house in Foundry VTT: a library, a door, and a well in the next room, with three tokens',
          hint: 'Choose an action to see it on the map and hear it.',
          heard: 'In Tenebrisona',
          stop: 'Stop',
          region: {
            name: 'Region: whisper',
            do: 'Take Armitage to the well',
            undo: 'Bring Armitage back',
            why: 'A Region of the map sets off a sound when a token enters, leaves or starts its turn there.',
            heard: 'Only the headphones of Armitage hear the voices. The others go on with the waltz.',
            left: 'Armitage left the Region, and the voices are gone.'
          },
          loss: {
            do: 'Mark a loss of {loss} on the sheet',
            undo: 'Give the Sanity back',
            why: 'The card in the chat confirms what was sent, and resends the bout with another sound.',
            sanity: 'Sanity',
            sent: '✓ Loss sent to Tenebrisona'
          },
          macro: {
            do: 'Click the Mythos III macro',
            undo: 'Click the macro again',
            why: 'Drag Scenes, effects, playlists and loops from the Keeper’s console to the macro bar or to a journal.',
            heard: 'The drone and the heart come in under the music.',
            left: 'The tension goes down, and only the music is left.'
          }
        },
        more: 'The module is free, for Foundry VTT 12 to 14, and the app itself exports it. Regions need version 13. The bridge listens only inside your computer, with a token.',
        link: 'How to connect it',
        unofficial: 'Community module. Foundry Virtual Tabletop belongs to Foundry Gaming, LLC, which has no part in Tenebrisona and does not endorse it.'
      }
    },
    faq: {
      more: 'Still wondering? Ask the community',
      title: 'Before you ask',
      items: [
        { question: 'Do I use my own MP3, WAV, FLAC or OGG files, or do I need to download packs?', answer: 'Your own files. Bring MP3, WAV, FLAC, OGG, Opus, M4A, AAC or WebM into the library, and the originals are never changed. No pack is required: the app also comes with whispers, drones, heartbeats and other effects, so it plays even with an empty library.' },
        { question: 'Does it use a lot of RAM or CPU next to Foundry VTT and Discord?', answer: 'It was made to share the computer. Long music and ambiences are read from the disk in parts, instead of being opened whole in memory, and only short effects stay loaded. We have not published a measurement of RAM or CPU, because it depends on the scene and on the computer, so try it with your Foundry and Discord open before the session.' },
        { question: 'Is it really free? Does it need an account or the internet, or collect data?', answer: 'Yes, it is free and open source, under the Apache 2.0 license, with no paid version. There is no account and no data collection, and your campaigns stay on your computer. The internet is only needed for what depends on it: Discord, cover search, sounds brought from a link and new versions.' },
        { question: 'Does it work with other RPGs, such as Delta Green, Vaesen, Ordem Paranormal, Kult or Alien?', answer: 'Yes, for the sound. The library, the scenes, the tension levels, the chase and the voices do not depend on any rules. What is specific to Call of Cthulhu 7th Edition is the Sanity tracking, with its bouts of madness, and the automatic reading of the sheets in Foundry, which needs the CoC7 system.' },
        { question: 'Is it for a table in person or online?', answer: 'Both. In person, the table hears one output and the Keeper can listen to another, and private whispers reach the phones of the players over Wi-Fi. Online, a Discord bot of your own plays the session in the voice channel, and the Foundry VTT module takes the whispers to each player.' }
      ]
    },
    closing: {
      title: 'The table is waiting',
      text: 'It is free, and it will stay free. If it scares your players, tell us about it.',
      community: 'Join the community',
      manual: 'Read the manual'
    }
  },

  shot: { enlarge: 'Enlarge the image', view: 'Enlarged image', close: 'Close' },

  copy: { copy: 'Copy', copied: 'Copied', hash: 'Copy the SHA-256 of {name}' },

  voicePreview: {
    line: 'The most merciful thing in the world, I think, is the inability of the human mind to correlate all its contents.',
    source: 'From “The Call of Cthulhu”, by H. P. Lovecraft (1928). Read by Martin Reyto for LibriVox, in the public domain.',
    choose: 'Who speaks through it',
    label: 'Voice preview',
    hear: 'Hear voice',
    stop: 'Stop',
    clean: 'Clean voice',
    changed: 'Transformed',
    failed: 'The browser did not let the sound start. Try once more.'
  },

  downloadPage: {
    title: 'Take the grimoire home',
    lead: 'Free, with no account and no paid version. Everything runs on your computer.',
    tableCaption: 'Packages of version {version}',
    columns: { system: 'System', file: 'File', size: 'Size', hash: 'SHA-256' },
    kinds: {
      'windows-installer': { name: 'Windows, installer', detail: 'Adds the app to the Start menu' },
      'windows-portable': { name: 'Windows, portable', detail: 'One file, with no installation' },
      'linux-appimage': { name: 'Linux, AppImage', detail: 'Experimental: not yet tested by hand' }
    },
    mac: { name: 'macOS', detail: 'No official package. Run it from the source code' },
    source: { name: 'Source code', detail: 'Any system with Node.js 24' },
    get: 'Download',
    howTo: 'See how',
    sums: 'All hashes, in SHA256SUMS.txt',
    noHash: 'In SHA256SUMS.txt',
    unknownTitle: 'GitHub did not answer',
    unknown: 'The sizes and hashes come from there, and they could not be read just now. The installers are on the releases page.',
    emptyTitle: 'The first installer is not out yet',
    empty: 'Nothing was published in the releases so far, so there is no file and no hash to show. Today the app runs from the source code, in four commands:',
    comingTitle: 'What comes with the first version',
    comingLead: 'These packages appear here, with size and SHA-256, as soon as the version is published:',
    requirementsFirst: 'What you need before the commands',
    releases: 'Open the releases on GitHub',
    installTitle: 'Install and update',
    install: {
      windows: {
        title: 'On Windows',
        steps: [
          'Download the installer above. If you prefer not to install anything, take the portable version.',
          'Compare the SHA-256, with the command below. It must be equal to the published one.',
          'Open the file. If SmartScreen shows a warning, choose “More info” and then “Run anyway”.',
          'From version 0.3.0 on, the installed app tells you when there is a new version, and updates itself when you ask. In an older one, or in the portable version, download the new one here. Your campaigns stay, and the database gets a backup before each change of format.'
        ]
      },
      linux: {
        title: 'On Linux',
        steps: [
          'Download the AppImage above.',
          'Make it executable and open it, with the commands below.',
          'From version 0.3.0 on, the app tells you when there is a new version, and updates itself when you ask. In an older one, replace the file with the new one.'
        ]
      }
    },
    requirementsTitle: 'What the computer needs',
    requirements: [
      ['System', 'Windows 11, 64 bits, is where it is developed and tested. Linux is experimental.'],
      ['Screen', '800 × 600 or larger. It was designed for a notebook next to the Keeper’s screen.'],
      ['Sound', 'One output is enough. With two, the Keeper listens to a sound before the table does.'],
      ['Internet', 'Not needed to play. Only for Discord, covers, downloads from a link and new versions.']
    ],
    sourceTitle: 'Run from the source code',
    sourceLead: 'You need {git} and {node} 24.15 or newer, in the 24 line. Then:',
    sourceNote: 'The first time downloads Electron and may take a few minutes. To make a package for your own system, run the command for it:',
    foundryTitle: 'Module for Foundry VTT',
    foundry: 'The module comes inside the app: turn the bridge on in Settings and choose “Export Foundry VTT module”. The code and the full guide are on GitHub.',
    foundryLink: 'Open the module on GitHub',
    foundryDocs: 'Read how to connect it'
  },

  packsPage: {
    title: 'Packs and voices',
    lead: 'Voices for the monsters and sounds for the rooms, free to use at your table and to change.',
    submit: 'Send your pack or voice',
    voicesTitle: 'Voices ready to import',
    voicesLead: 'Download the file and open Liber Azathoth > Voice Creator > Import voice. Everything can be adjusted there.',
    voicePreviewNote: 'Each preview is a real reading, “{line}”, through the same effects as the app. {source}',
    downloadVoice: 'Download voice',
    dials: {
      pitch_semitones: 'Pitch',
      formant_shift: 'Throat',
      distortion_drive: 'Growl',
      echo_feedback: 'Echo',
      reverb_mix: 'Crypt',
      radio_mix: 'Radio',
      bubble_depth: 'Bubbles',
      stereo_spread: 'Two mouths'
    },
    acting: 'How to speak',
    audioTitle: 'Sound packs',
    preparing: 'In preparation',
    listen: 'Hear a sketch',
    stopListening: 'Stop',
    previewNote: 'The sketch uses the sounds that come with the app. It is not a recording from the pack.',
    license: 'License',
    credits: 'By',
    openPack: 'Open the pack',
    followPack: 'Follow the pack',
    submitTitle: 'Bring yours to the table',
    submitSteps: [
      'In the app, export the voice from the Voice Creator, or gather the sounds of your pack.',
      'Check the license. For sounds, we ask for CC0 or CC BY, with the source of each file. Recordings from films, games and commercial records cannot come in.',
      'Open the form below, answer the questions and attach the file. If you know Git, a pull request works too.'
    ],
    submitGuide: 'Guide for pull requests',
    submissionTitle: 'Community pack or voice: ',
    submissionBody: '### What is it?\nA voice preset or a sound pack? Tell us what it is for at the table.\n\n### License\nCC0 or CC BY 4.0. Write the source and the author of each file.\n\n### Credits\nHow do you want your name to appear?\n\n### File\nDrag the voice .json (inside a .zip) here, or paste the link to the pack.\n\n- [ ] I made this, or its license allows it to be shared.\n- [ ] It has no recording from a film, game or commercial record, and no text from a rulebook.\n'
  },

  docsPage: {
    title: 'The Keeper’s manual',
    lead: 'Short chapters, to read before the session. Start with the first.',
    navLabel: 'Chapters',
    onThisPage: 'On this page',
    position: 'Chapters of the Manual ({at} of {total})',
    filter: 'Filter the chapters',
    filterHint: 'Title, subject or key word',
    filterCount: 'Chapters found: {count}',
    filterEmpty: 'No chapter talks about that. Try another word, or ask the community.',
    previous: 'Previous chapter',
    next: 'Next chapter',
    edit: 'Improve this page on GitHub',
    all: 'All chapters',
    keys: { label: 'Keyboard to rehearse the shortcuts', hint: 'Rehearse here: press a key and see what it does in the session.' }
  },

  communityPage: {
    title: 'Around the table',
    lead: 'Tenebrisona is made in the open, by people who run games. Ask, suggest, disagree.',
    doors: {
      question: { title: 'Ask a question', text: 'Setup, sound cards, rules. No question is too small.' },
      idea: { title: 'Suggest an idea', text: 'What did your last session need?' },
      show: { title: 'Show your table', text: 'Packs, voices and stories of who did not make it.' },
      bug: { title: 'Report a problem', text: 'With a guided form, in English or Portuguese.' },
      discord: { title: 'Sit with us', text: 'Our Discord server, with voices, stories and playtests.' }
    },
    boardTitle: 'What the table asks for',
    ideasTitle: 'Most voted ideas',
    ideasEmpty: 'No idea is open yet. The first one will be at the top.',
    ideasAction: 'Suggest the first',
    voteHint: 'To vote, open the idea and react with a thumbs up.',
    helpTitle: 'Work for new hands',
    helpEmpty: 'No task is marked for newcomers at the moment. The contribution guide has other ways to help.',
    helpAction: 'Read the guide',
    votes: '{count} votes',
    comments: '{count} comments',
    talkTitle: 'Conversation',
    talkLead: 'The messages live in GitHub Discussions, so a GitHub account is needed to write. Anyone can read.',
    talkClosedTitle: 'The conversation is on GitHub',
    talkClosed: 'Comments do not appear on this page yet. Meanwhile, everything happens in the Discussions of the project.',
    talkOpen: 'Open the Discussions',
    noScript: 'Comments need JavaScript.'
  },

  changelogPage: {
    title: 'Changelog',
    lead: 'What changed in each version, written for whoever sits behind the screen.',
    rss: 'Follow by RSS',
    unreleased: 'Not released yet',
    published: 'Published on {date}',
    inDevelopment: 'In development, with no installer published',
    onGitHub: 'See on GitHub',
    fullHistory: 'All releases on GitHub'
  },

  legalPages: {
    updated: 'Last changed on {date}',
    onThisPage: 'On this page',
    links: {
      discussions: 'GitHub Discussions',
      organization: 'the Tenebrisona organization on GitHub',
      license: 'Apache License 2.0',
      conduct: 'Code of Conduct',
      policy: 'Fan Material Policy',
      privacy: 'privacy policy',
      discordPrivacy: 'Discord’s privacy policy',
      discordTerms: 'Discord’s terms',
      githubPrivacy: 'GitHub’s privacy statement',
      cloudflarePrivacy: 'Cloudflare’s privacy policy'
    }
  },

  privacyPage: {
    title: 'Privacy',
    lead: 'What stays with you, what leaves your computer, and what the Archivist writes down.',
    sections: {
      short: {
        title: 'In short',
        text: [
          'Tenebrisona is a free project, made by volunteers. It has no accounts, no ads and no telemetry, and it does not sell data or build profiles of anyone.',
          'There are three things with this name, and each treats data in its own way: the app, this website and the bot of our Discord server.'
        ]
      },
      app: {
        title: 'The desktop app',
        text: [
          'The app runs on the Keeper’s computer. Investigations, sheets, sounds and settings stay there, in a local database and in ordinary files. We have no server that receives them, and we cannot see them.',
          'The internet comes in only for what you use, with one exception: when it opens, the installed app asks GitHub for the number of the latest version. You can turn that off in Settings. A new version is only downloaded, also from GitHub, when you ask. The search for covers sends words from the title of a sound to public image and music catalogs. Importing from a link contacts the site of that link. Your own Discord bot talks to Discord. Table Headphones and the Foundry VTT bridge work between the devices of your table.',
          'Tokens that you paste, such as the one of your own Discord bot, stay on your computer, encrypted by the operating system. On a system that offers no such encryption, they stay in the local database without it.',
          'To erase everything, remove the app and its data folder.'
        ]
      },
      site: {
        title: 'This website',
        text: [
          'tenebrisona.com is a set of static pages. It uses no tracking cookies, no ads and no visitor analytics. Your browser keeps two things for itself: the language you chose and, until you close the tab, a copy of public lists from GitHub.',
          'The pages are delivered by Cloudflare, which handles your IP address to do so, under {cloudflarePrivacy}. Some pages ask GitHub for the latest release and the open ideas, and GitHub sees that request.',
          'The comments of the community page are GitHub Discussions, shown by Giscus. To write one, you sign in with your GitHub account, and what you write is public there, under {githubPrivacy}.'
        ]
      },
      bot: {
        title: 'Tenebrisona Archivist, on Discord',
        text: [
          'When you use a command or a button, Discord sends the bot your user ID, your language and what you filled in. The bot uses this to answer, and keeps no history of commands or dice.',
          'Outside our community server, that is all it does. It ignores, and does not keep, anything else that Discord tells it about the people, roles and channels of other servers.',
          'In our server, it also gives the roles you choose, greets new posts in the forums, and records arrivals in a log channel, with the name and the ID of who came in. When a story receives five candles, the bot reads that message and posts an excerpt of up to 600 characters, with its author and a link, in the Sealed Archive. When the team approves a creation, the bot reads that post and its file, and announces it with the name of its author.',
          'In the forums, it checks who answered each open post, to warn the team, ask whether it was solved and close the ones that went quiet. If you report a message, the team gets, in a private channel, the link to it, its author and who reported it.',
          'Its memory is one small file. It holds the IDs of messages already sealed and of creations already approved, the IDs and dates of the posts it follows, links for the summary of the week, and markers of what it has already told from GitHub. While a table opened with /table is on, it also holds what was written in the card and the IDs of the Keeper and the players. For a report, it holds the ID of the message and of who sent it, so as not to repeat it. It holds no names and no text of messages of the chat.',
          'We do not sell this data, make profiles from it or share it with anyone. The messages themselves are on Discord, under {discordPrivacy}.'
        ]
      },
      rights: {
        title: 'Ask for a removal',
        text: [
          'You can ask what the bot holds about you, or ask us to remove an ID, a log entry, an excerpt or an announcement. Deleting your original message does not delete the excerpt, so tell us about it.',
          'Write to the team in our Discord server, or open a conversation in {discussions}. Discussions are public: say only what you need, and leave out personal data. The people behind the project are in {organization}.'
        ]
      },
      changes: {
        title: 'When this page changes',
        text: ['The date at the top changes with it, and every earlier version stays in the public history of this site on GitHub.']
      }
    }
  },

  termsPage: {
    title: 'Terms',
    lead: 'What you can expect from Tenebrisona, and what the table expects from you.',
    sections: {
      about: {
        title: 'What these terms cover',
        text: ['The Tenebrisona app, this website, the community spaces of the project and the Tenebrisona Archivist bot on Discord. By using one of them, you agree with what is here. If you do not agree, do not use it.']
      },
      software: {
        title: 'The software',
        text: [
          'The code is free and open, under the {license}. You can use it, study it, change it and share it, as the license says. If this page and the license ever disagree about the code, the license wins.',
          'It is offered as is, without warranties of any kind. Volunteers make it, and it can fail in the middle of a session. Keep a copy of what matters to you. To the extent the law allows, the project does not answer for damage that comes from its use.'
        ]
      },
      bot: {
        title: 'The Archivist on Discord',
        text: [
          'The bot rolls dice, suggests voices and helps you find your way in the app. It is free, and it can stop, change or lose a command without notice.',
          'Do not use it to disturb other people, to try to break it, or to get around the rules of a server. We can block its use in those cases. {discordTerms} also apply to everything that happens there.',
          'What the bot does with your data is in the {privacy}.'
        ]
      },
      community: {
        title: 'Around the table',
        text: [
          'Horror stays in the fiction. Treat people with respect: harassment, hate and spam have no place here, and the team can remove messages and people. The {conduct} applies in every space of the project.'
        ]
      },
      creations: {
        title: 'Packs and voices that you share',
        text: [
          'Share only what you made, or what you may share, under CC0 or CC BY 4.0. Say which license it is, and give the author and the source of each audio file.',
          'Do not send audio from films, games or commercial albums, pirated material, or text from the rulebooks. We remove what breaks this rule.',
          'What you make is still yours. The license you choose is what lets other tables use it. If something of yours was published here without permission, tell us in {discussions}, and we will take it down.'
        ]
      },
      chaosium: {
        title: 'Call of Cthulhu and Chaosium',
        text: [
          'Tenebrisona is fan material. Call of Cthulhu is a trademark of Chaosium Inc., and we use it under their {policy}. Chaosium does not publish, endorse or specifically approve this project.',
          'The project charges for nothing and does not replace the books. To play, you need the rules of the game, which are sold by Chaosium.'
        ]
      },
      changes: {
        title: 'When these terms change',
        text: ['The date at the top changes with them, and every earlier version stays in the public history of this site on GitHub. Questions are welcome in {discussions}.']
      }
    }
  },

  notFound: {
    title: 'This page was torn out',
    text: 'Perhaps the address is wrong, or perhaps someone did not want you to read it.',
    home: 'Back to the cover'
  },

  rss: { title: 'Tenebrisona releases', description: 'New versions of Tenebrisona, the free soundboard for Call of Cthulhu.' }
}

export type Dictionary = typeof en
