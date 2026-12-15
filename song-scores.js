// Local study arrangements. Each part contains a heading, chord bars and the right-hand line.
const songScores = {
  'toys': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    version: 'В паузах правой руки бас продолжает звучать. Каждый следующий куплет играй по тем же нотам.',
    parts: [
      [
        'Куплет',
        'C G/B | Am | Dm G | G | Dm | G7 | C | C',
        'G4/dq E4/e G4/dq E4/e | G4/q G4/q F4/q E4/q | D4/q E4/q G4/h | R/w | ' +
        'G4/dq D4/e G4/dq D4/e | G4/q F4/q E4/q D4/q | C4/q E4/q G4/h | R/w |'
      ],
      [
        'Завершение куплета',
        'G | C C7 | F | Fm | C | Am | Dm G7 | C',
        'G4/q G4/q A4/q G4/q | C5/q C5/q A4/q G4/q | C4/dq C4/e F4/q G4/q | A4/q A4/q G4/q F4/q | ' +
        'E4/q E4/q F4/q E4/q | G4/w | F4/h D4/h | C4/w |'
      ]
    ]
  },
  'grasshopper': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    parts: [
      [
        'Куплет',
        'Am | Am E7 | E7 Am | Am E7 | E7 Am',
        'R/dh R/e A4/e | E4/e A4/e E4/e A4/e G#4/e G#4/q G#4/e | E4/e G#4/e E4/e G#4/e A4/e A4/q A4/e | E4/e A4/e E4/e A4/e G#4/e G#4/q G#4/e | ' +
        'E4/e G#4/e E4/e G#4/e A4/h |'
      ],
      [
        'Припев',
        'G7 | G7 C | E7 Am | G7 C | E7 Am',
        'R/dh R/e A4/e | B4/e B4/e B4/e B4/e B4/e C5/e C5/e C5/e | C5/e B4/e A4/e G#4/e A4/e A4/q A4/e | B4/e B4/e B4/e B4/e B4/e C5/e C5/e C5/e | ' +
        'C5/e B4/e A4/e G#4/e A4/h |'
      ]
    ]
  },
  'smile': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    parts: [
      [
        'Куплет',
        'C | C G7 | C | F | C | Am A7 | Dm | C G7 | C',
        'R/dh G4/e E4/e | A4/q G4/q D4/e F4/e E4/e D4/e | C4/dh E4/e G4/e | A4/e A4/e A4/e B4/e D5/e C5/e B4/e A4/e | ' +
        'C5/q G4/h A4/e B4/e | C5/dq B4/e A4/e E4/e G4/e F4/e | A4/dh B4/e A4/e | C5/e G4/e B4/e A4/e A4/e G4/e D4/e E4/e | ' +
        'D4/q C4/dh |'
      ],
      [
        'Припев',
        'Cm | Cm | Fm | B♭7 | E♭ C7 | Fm | G7 | G7 | Cm | Fm | G7 | Fm G7 | C',
        'R/dh C4/e Eb4/e | G4/e G4/e G4/e G4/e G4/q C5/e C4/e | Eb4/e D4/e D4/e D4/e D4/q D4/e Eb4/e | G4/e F4/e G4/e Ab4/e G4/e F4/e G4/e Ab4/e | ' +
        'C5/q Bb4/h C5/e G4/e | Bb4/e Ab4/e Ab4/e Ab4/e Ab4/q C5/e F4/e | Ab4/e G4/e G4/e G4/e G4/q C5/e Eb4/e | D4/e Eb4/e F4/e Ab4/e G4/e F4/e Eb4/e F4/e | ' +
        'Ab4/q G4/h C5/e G4/e | Bb4/e Ab4/e Ab4/e Ab4/e Ab4/q C5/e F4/e | Ab4/e G4/e G4/e G4/e G4/q C5/e Eb4/e | D4/e Eb4/e F4/e Ab4/e G4/e F4/e Eb4/e F4/e | ' +
        'G4/q C4/dh |'
      ]
    ]
  },
  'gena': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    parts: [
      [
        'Куплет',
        'Am | Am | E7 | E7 | Am | A7 | Dm | Am E7 | Am',
        'R/dh E4/e F4/e | E4/q A3/e B3/e C4/e A3/e E4/e F4/e | E4/q B3/e C4/e D4/e B3/e E4/e F4/e | E4/q B3/e C4/e D4/q E4/e F4/e | ' +
        'E4/dh A4/e Bb4/e | A4/q E4/e F4/e G4/e E4/e A4/e Bb4/e | A4/q D4/e E4/e F4/e A4/e G4/e F4/e | A4/q E4/e C4/e B3/q D4/e C4/e | ' +
        'A3/w |'
      ],
      [
        'Припев',
        'E7 | E7 | Am | G7 | C A7 | Dm | Am | Dm E7 | Am',
        'R/h R/e A3/e A3/e C4/e | C4/q B3/h B3/e D4/e | D4/q C4/h C4/e E4/e | E4/q D4/h F4/e E4/e | ' +
        'G4/dh E4/e G4/e | G4/q F4/h D4/e F4/e | F4/q E4/h C4/e E4/e | D4/h E4/h | ' +
        'A3/w |'
      ]
    ]
  },
  'wagon': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    parts: [
      [
        'Куплет',
        'Am | Dm | G7 | C E7 | Am | Dm | Am E7 | Am',
        'E4/e A4/e G#4/e A4/e B4/e A4/e G4/e A4/e | G4/q F4/q F4/h | D4/e G4/e F#4/e G4/e A4/e G4/e D4/e F4/e | E4/w | ' +
        'E4/e A4/e G#4/e A4/e B4/e A4/e G4/e F4/e | E4/q D4/q A4/h | E4/e C5/e B4/e A4/e G#4/e A4/e B4/e G#4/e | A4/w |'
      ],
      [
        'Припев',
        'A7 Dm | G7 C | A7 Dm | Am E7 | A7 Dm | E7 Am | A7 Dm | E7 Am',
        'A4/q E4/e A4/e G4/e F4/e D4/q | F4/e E4/e B3/q F4/e E4/e C4/q | R/e A4/e G#4/e A4/e B4/e A4/e F4/q | E4/e C5/e B4/e C5/e A4/h | ' +
        'A4/q E4/e A4/e G4/e F4/e D4/q | F4/e E4/e B3/q F4/e E4/e C4/q | A4/q G#4/e A4/e B4/e A4/e F4/q | E4/e C5/e B4/e C5/e A4/h |'
      ]
    ]
  },
  'chunga': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    version: 'Первый такт каждой части даёт время отсчитать вступление. На припеве минор сменяется мажором.',
    parts: [
      [
        'Куплет',
        'Am | Am | Am | Dm E7 | Am | Am G7 | C | Dm E7 | Am',
        'R/dh A3/e C4/e | E4/e E4/dq E4/de D4/s E4/e F4/e | E4/h R/q A3/e C4/e | B3/e B3/dq B3/de C4/s D4/e E4/e | ' +
        'C4/dh A3/e C4/e | E4/e E4/dq E4/de D4/s E4/e F4/e | E4/h R/q A3/e C4/e | B3/e B3/dq B3/de C4/s D4/e E4/e | ' +
        'A3/w |'
      ],
      [
        'Припев',
        'E7 | E7 | A | E7 | A | E7 | A | E7 | A',
        'R/dh E4/e A4/e | G#4/de F#4/s E4/e F#4/e G#4/de F#4/s E4/e F#4/e | F#4/de E4/s E4/e F#4/e F#4/de E4/s E4/e F#4/e | F#4/de E4/s E4/e F#4/e F#4/de E4/s F#4/e G#4/e | ' +
        'F#4/de E4/h R/s E4/e A4/e | G#4/de F#4/s E4/e F#4/e G#4/de F#4/s E4/e F#4/e | F#4/de E4/s E4/e F#4/e F#4/de E4/s E4/e F#4/e | F#4/de E4/e E4/e F#4/s F#4/de E4/s D4/e C#4/e | ' +
        'B3/e A3/dh R/e |'
      ]
    ]
  },
  'antoshka': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    parts: [
      [
        'Куплет',
        'G7 | G7 C | G7 C | E7 Am | G7 | C',
        'R/dh R/e E4/e | D4/e D4/q E4/e C4/e C4/q E4/e | D4/e D4/e B3/e G3/e E4/q C4/e E4/e | D4/e D4/q E4/e C4/e C4/q E4/e | ' +
        'D4/e E4/e D4/e C4/e B3/q A3/q | G3/w |'
      ],
      [
        'Припев',
        'G7 | G7 | C | G7 C | G7 C | G7 | C | G7 C | G7 C | F G | G7 C',
        'R/dh E4/e F4/e | E4/e D4/h R/e D4/e E4/e | D4/e C4/h R/e E4/e F4/e | E4/e D4/e C4/e B3/e D4/e C4/e E4/e F4/e | ' +
        'E4/e D4/e C4/e B3/e D4/e C4/dq | R/q G4/e G4/e A4/e G4/dq | R/q G4/e G4/e A4/e G4/e E4/e F4/e | E4/e D4/e C4/e B3/e D4/e C4/e E4/e F4/e | ' +
        'E4/e D4/e C4/e B3/e D4/e C4/q E4/e | D4/q B3/q C4/dq E4/e | D4/q B3/q C4/h |'
      ]
    ]
  },
  'mammoth': {
    source: 'https://tyappu.narod.ru/mid_school.html',
    parts: [
      [
        'Куплет',
        'C | C | C | F | C | F D7 | G | Dm G | C E7',
        'R/dh R/e E4/e | G4/e G4/e G4/e G4/q A4/q E4/e | G4/e G4/e G4/e G4/h C4/e | A4/e A4/e A4/e A4/q C5/q B4/e | ' +
        'A4/e G4/e G4/e G4/h G4/e | C5/e B4/e C5/e B4/q A4/q B4/e | A4/q G4/h R/e G4/e | C5/e D4/e E4/e F4/q A4/q G4/e | ' +
        'F4/q E4/dh |'
      ],
      [
        'Припев',
        'Am | Am | Am | Am | Dm | Dm | E7 | E7 | Am',
        'R/dh R/e E4/e | A4/e B4/e C5/e B4/q A4/q E4/e | A4/e B4/e C5/e B4/q A4/q E4/e | A4/e B4/e C5/e B4/q A4/q E4/e | ' +
        'G4/e F4/e E4/e G4/q F4/q F4/e | D5/e C5/e D5/e C5/q B4/q A4/e | A4/q E4/h R/e E4/e | E4/e G#4/e B4/e D5/q C5/q B4/e | ' +
        'D5/q C5/dh |'
      ]
    ]
  },
  'clouds': {
    source: 'https://tyappu.narod.ru/mid_school.html',
    parts: [
      [
        'Куплет',
        'Am | Am E | Am | G7 | C | Dm | Am | E7 | Am',
        'R/dh E4/e A4/e | C5/q B4/e A4/e G#4/e A4/e B4/e G#4/e | A4/dh E4/e F4/e | G4/q G4/e G4/e A4/e G4/e F4/e G4/e | ' +
        'F4/q E4/h F4/e E4/e | D4/q F4/e A4/e D5/e C5/e B4/e A4/e | C5/dh B4/e A4/e | E4/q A4/e B4/e C5/e B4/e D5/e C5/e | ' +
        'B4/q A4/q E4/e A4/e C5/e E5/e |'
      ],
      [
        'Припев',
        'Am | E7 | E7 | E7 | E7 | Am | A7 | Dm | G7 | C | F Dm | Am | E7 | Am',
        'R/q E5/e E5/e F5/e E5/e D5/e C5/e | E5/dq B4/h R/e | R/h E4/e G#4/e B4/e D5/e | R/w | ' +
        'R/q E5/e D5/e E5/e F5/e E5/e D5/e | F5/dq E5/h R/e | R/q F5/e E5/e F5/e E5/e D5/e C#5/e | E5/q D5/e F4/h R/e | ' +
        'R/h E5/q B4/q | D5/h C5/h | R/q D5/e C5/e D5/e C5/e B4/e A4/e | E5/q C5/e A4/h R/e | ' +
        'R/h C5/q G#4/q | A4/w |'
      ]
    ]
  },
  'cheburashka': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    parts: [
      [
        'Куплет',
        'Am | Am | E7 | C | G7 C | A7 Dm | G7 C | Dm Am | E7 Am',
        'R/dh R/e E4/e | F4/e E4/e C4/e A3/e C4/q B3/e D4/e | E4/e D4/e B3/e D4/e F4/q E4/e G4/e | A4/e G4/e E4/e C4/e E4/q D4/e D4/e | ' +
        'E4/e D4/e E4/e F4/e G4/dq E4/e | A4/e A4/q A3/s A3/s D4/de D4/de D4/e | G4/e G4/e D4/e F4/e E4/q C#4/e G4/e | F4/e D4/dq E4/e C4/dq | ' +
        'E4/e D4/e B3/e C4/e A3/h |'
      ],
      [
        'Повтор заключительных строк',
        'A7 | A7 Dm | G7 C | Dm Am | E7 Am',
        'R/dh R/e E4/e | A4/e A4/q A3/s A3/s D4/de D4/de D4/e | G4/e G4/e D4/e F4/e E4/de E4/de G4/e | F4/e D4/dq E4/e C4/dq | ' +
        'E4/e D4/e B3/e C4/e A3/h |'
      ]
    ]
  },
  'swings': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    version: 'В припеве ля минор сменяется ля мажором. Следи за до♯ и фа♯.',
    parts: [
      [
        'Куплет',
        'Am | G♯dim7 | Am | G♯dim7 | A7 | Dm | Dm | E7 | Am | G♯dim7 | A7 | Dm | Dm | Am | Dm | C | Dm | Am | Dm E7 | Am',
        'E5/dq F5/e E5/e C5/e B4/e A4/e | C5/q B4/dh | E5/dq F5/e E5/e C5/e B4/e A4/e | B4/w | ' +
        'C#5/dq D5/e E5/e E5/e F5/e G5/e | G5/q F5/h F5/e E5/e | E5/q D5/h A4/e B4/e | B4/w | ' +
        'E5/dq F5/e E5/e C5/e B4/e A4/e | C5/q B4/dh | C#5/dq D5/e E5/e E5/e F5/e G5/e | F5/dh F5/e G5/e | ' +
        'A5/q A5/h A5/e A5/e | A5/q E5/h E5/e E5/e | F5/q F5/q E5/q D5/q | C5/dh F5/e G5/e | ' +
        'A5/q A5/h A5/e A5/e | A5/q E5/h E5/e E5/e | F5/q F5/q E5/q G#4/q | A4/w |'
      ],
      [
        'Припев',
        'A | A | E | B7 | A | Dm | A | B7 E | A | Dm | A | B7 E | A',
        'R/dh R/e E4/e | C#5/q C#5/h C#5/e D5/e | C#5/q B4/h R/e B4/e | F#5/h R/e F#5/e E5/e D#5/e | ' +
        'E5/dh A4/q | A5/h R/e A5/e G5/e F5/e | F5/q E5/h R/e E5/e | F#5/e E5/e F#5/h R/e E5/e | ' +
        'E5/dh A4/q | A5/h R/e A5/e G5/e F5/e | F5/q E5/h R/e E5/e | F#5/e E5/e F#5/h G#4/q | ' +
        'A4/w |'
      ]
    ]
  },
  'bremen': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    parts: [
      [
        'Куплет',
        'C | Em | Dm | G | C | Am | Dm G | C Am | Dm | G',
        'C4/e C4/e C4/e D4/e E4/e E4/e C4/e E4/e | G4/q E4/q G4/h | F4/e F4/e F4/e E4/e D4/e D4/e F4/e A4/e | G4/q F4/q G4/h | ' +
        'E4/dq E4/e G4/q E4/q | A4/e A4/e A4/e B4/e C5/q A4/q | D5/e D5/e D5/e C5/e B4/e G4/e B4/e D5/e | C5/q B4/q A4/h | ' +
        'F4/dq G4/e A4/q C5/q | B4/q A4/q B4/q D5/q |'
      ],
      [
        'Припев',
        'C | Am | Dm | B♭ G | C',
        'E5/e D5/e C5/dq C5/e C5/e B4/e | C5/e B4/e A4/dq A3/e C4/e E4/e | F4/q F4/dq F4/e F4/e E4/e | D4/q D4/e D4/q G3/e G3/q | ' +
        'C4/w |'
      ]
    ]
  },
  'umka': {
    source: 'https://tyappu.narod.ru/mid_school.html',
    parts: [
      [
        'Куплет',
        'C | G | G7 | C C7 | F | Em Am | Dm G7 | C',
        'G4/e A4/e A4/q G4/e A4/e G4/q | G4/e A4/e A4/q G4/e A4/e G4/q | R/e G4/s A4/s A4/de G4/s A4/e G4/q A4/e | E5/w | ' +
        'D5/e E5/e E5/de D5/s E5/e D5/dq | B4/e D5/e D5/de C5/s D5/e C5/e B4/e A4/e | C5/dq A4/e B4/dq B4/e | C5/w |'
      ]
    ]
  },
  'buratino': {
    source: 'https://netnotes.narod.ru/sbm/midi/index.html',
    version: 'После коротких фраз куплета правая рука играет инструментальные ответы.',
    parts: [
      [
        'Куплет',
        'C | C | C | C | C | Dm | Dm | Dm | G7 | Am | F | Dm | F',
        'R/dh R/e E4/e | G4/e E4/e G4/e E4/e G4/e A4/q E4/e | R/dh R/e Eb4/e | E4/e G4/e C5/e E5/q D5/e C5/e B4/e | ' +
        'C5/e E4/e G4/e C5/q B4/e A4/e E4/e | F4/e E4/e F4/e E4/e F4/e A4/q D4/e | R/dh R/e C#4/e | D4/e F4/e A4/e D5/q C5/e B4/e Bb3/e | ' +
        'B3/e D4/e G4/e B4/q A4/q G4/e | A4/e G4/e A4/e G4/e A4/e G4/e A4/e G4/e | C5/e B4/e C5/e B4/e C5/e B4/e C5/e C5/e | D5/e C5/e D5/e C5/e D5/e C5/e D5/e D5/e | ' +
        'F5/e F5/e F5/e F5/e F5/q F5/e G4/e |'
      ],
      [
        'Припев',
        'G | C | F G | C | F G | Em | Am | Em | Am D | G | F G | C',
        'C4/e E4/e E4/q G4/h | C4/h R/e C4/e D4/e E4/e | F4/e F4/q G4/q G4/dq | C4/h R/e C4/e D4/e E4/e | ' +
        'F4/e F4/q G4/q G4/dq | B3/h R/e E4/e G4/e B4/e | B4/e A4/q E4/q C4/dq | B3/h R/e E4/e G4/e B4/e | ' +
        'B4/e A4/q F#4/q D4/dq | D4/e G4/q F4/e A4/h | F4/e C5/q G4/e D5/h | C5/w |'
      ]
    ]
  },
  'yesterday': {
    source: 'https://udel.edu/~mm/beatles/music/midi/',
    version: 'Первую часть можно повторить перед средней частью.',
    parts: [
      [
        'Куплет',
        'F | Em7 A7 | Dm Dm/C | B♭ C | F | Dm G | B♭ F',
        'G4/e F4/e F4/dh | R/q A4/e B4/e C#5/e D5/e E5/e F5/e | E5/dq D5/e D5/h | R/q D5/e D5/s C5/e Bb4/e A4/de G4/e | ' +
        'Bb4/q A4/e A4/h G4/e | F4/q A4/e G4/h D4/e | F4/q A4/e A4/h R/e |'
      ],
      [
        'Средняя часть',
        'Em7 A7 | Dm B♭ | Gm C7 | F | Em7 A7 | Dm B♭ | Gm C7 | F',
        'A4/h A4/h | D5/q E5/q F5/q E5/e D5/e | R/e E5/q D5/e C5/q D5/e A4/e | F4/w | ' +
        'A4/h A4/h | D5/q E5/q F5/q E5/e D5/e | R/e E5/q D5/e C5/q E5/q | F5/w |'
      ],
      [
        'Возвращение темы',
        'F | Em7 A7 | Dm Dm/C | B♭ C | F | Dm G | B♭ F',
        'G4/e F4/e F4/dh | R/q A4/e B4/e C#5/e D5/e E5/e F5/e | E5/dq D5/e D5/h | R/q D5/e D5/s C5/e Bb4/e A4/de G4/e | ' +
        'Bb4/q A4/e A4/h G4/e | F4/q A4/e G4/h D4/e | F4/q A4/e A4/h R/e |'
      ]
    ]
  },
  'hey-jude': {
    source: 'https://udel.edu/~mm/beatles/music/midi/',
    version: 'В финале повторяй четыре такта коды по желанию.',
    parts: [
      [
        'Куплет',
        'F | F | C | C7 | F | B♭ | F | C7 | F',
        'R/dh C5/q | A4/h R/e A4/e C5/e D5/e | G4/dh G4/e A4/e | Bb4/q F5/dq F5/e E5/e C5/e | ' +
        'D5/e C5/e Bb4/e A4/h C5/e | D5/e D5/q D5/e G5/e F5/e E5/e D5/e | C5/h F4/e G4/e A4/e D5/e | C5/dq C5/e Bb4/e A4/e E4/e E4/e | ' +
        'R/e F4/dh R/e |'
      ],
      [
        'Средняя часть',
        'F7 | B♭ | Gm | C7 | F | F7 | B♭ | Gm | C7 | F | C7 | C7',
        'R/e F4/e F5/e D5/e D5/e C5/e C5/e Bb4/e | D5/q F5/e D5/dq F5/e Bb4/e | R/q F5/e D5/q C5/e Bb4/e C5/e | R/q D5/e C5/dq Bb4/e A4/e | ' +
        'R/e G4/e F4/dh | R/e F4/e F5/e D5/e D5/e C5/e C5/e D5/e | R/q F5/e D5/dq F5/e Bb4/e | R/q F5/e D5/q C5/e Bb4/e C5/e | ' +
        'R/q D5/e C5/q Bb4/q A4/e | R/e G4/e F4/dq F4/e C5/e D5/e | Eb5/e D5/e Eb5/q E5/e F5/e G5/q | G5/w |'
      ],
      [
        'Возвращение куплета',
        'F | F | C | C7 | F | B♭ | F | C7 | F',
        'R/dh C5/q | A4/h R/e A4/e C5/e D5/e | G4/dh G4/e A4/e | Bb4/q F5/dq F5/e E5/e C5/e | ' +
        'D5/e C5/e Bb4/e A4/h C5/e | D5/e D5/q D5/e G5/e F5/e E5/e D5/e | C5/h F4/e G4/e A4/e D5/e | C5/dq C5/e Bb4/e A4/e E4/e E4/e | ' +
        'R/e F4/dh R/e |'
      ],
      [
        'Кода',
        'F | E♭ | B♭ | F',
        'F4/h A4/h | C5/e C5/e C5/e Bb4/e Bb4/h | Bb4/e Bb4/e A4/e F4/e G4/q F4/q | F4/w |'
      ]
    ]
  },
  'imagine': {
    source: 'https://udel.edu/~mm/beatles/music/midi/',
    version: 'Повтори куплет дважды перед первым припевом.',
    parts: [
      [
        'Куплет',
        'C Cmaj7 | F | C Cmaj7 | F | C Cmaj7 | F | C Cmaj7 | F | F C/E | Dm F/C | G | G7',
        'R/q G4/e G4/e G4/q B4/e B4/e | A4/w | R/q G4/e G4/e G4/q B4/e B4/e | A4/w | ' +
        'R/q G4/q G4/q B4/e B4/e | A4/w | R/q G4/e G4/e G4/q B4/e B4/e | A4/w | ' +
        'A4/de A4/s C5/s A4/e C5/q R/s E5/e E5/e | D5/s C5/s A4/dh R/e | B4/e B4/dq B4/q C5/e D5/e | R/h E5/e G5/e E5/e D5/e |'
      ],
      [
        'Припев',
        'F G | C E7 | F G | C E7 | F G | C E7 | F G | C',
        'C5/q R/s A4/s C5/e B4/e C5/s B4/s A4/e A4/s B4/s | C5/e C5/dq B4/q B4/q | R/q R/s A4/s C5/e B4/e B4/s A4/e A4/s E4/e | R/dq C4/e E4/q D4/q | ' +
        'R/de A4/s A4/e C5/e B4/e C5/s B4/s A4/e B4/e | C5/e C5/s A4/s G4/q E4/q D4/q | R/dq C5/s C5/s D5/e E5/s D5/s C5/e D5/e | E5/s D5/s C5/dh R/e |'
      ]
    ]
  },
  'let-it-be': {
    source: 'https://udel.edu/~mm/beatles/music/midi/',
    version: 'Для следующих куплетов повтори схему. Гитарное соло опущено.',
    parts: [
      [
        'Куплет',
        'C | C G | Am F | C G | F C | C G | Am F | C G | F C',
        'R/dh R/e G4/s G4/s | G4/e G4/s A4/s E4/e G4/e G4/q C5/e D5/e | E5/e E5/e E5/q D5/e D5/e C5/e C5/e | E5/e E5/e F5/e E5/e D5/q E5/e D5/e | ' +
        'C5/dh R/e G4/e | G4/e G4/s A4/s E4/e G4/e G4/q C5/e D5/e | E5/e E5/e E5/q D5/e D5/e C5/e C5/e | E5/e E5/e F5/e E5/e D5/q E5/e D5/e | ' +
        'C5/dh R/q |'
      ],
      [
        'Припев',
        'Am | Am G | F C | C G | F C',
        'R/dh E5/s D5/e C5/s | R/q E5/s G5/e A5/q R/s G5/s G5/s E5/s D5/s | C5/q A4/s G4/e E5/h R/s | R/s E5/s E5/s E5/s F5/e E5/s E5/s D5/q R/s E5/s D5/s D5/s | ' +
        'C5/w |'
      ]
    ]
  },
  'love-me-do': {
    source: 'https://udel.edu/~mm/beatles/music/midi/',
    version: 'Куплет и средняя часть с коротким инструментальным ответом.',
    parts: [
      [
        'Куплет',
        'G | C | G | C | G | C | C | C | C | G | C | G | C',
        'D4/h D4/q F4/e G4/e | G4/dh F4/q | D4/h D4/q F4/e G4/e | G4/dh F4/q | ' +
        'D4/h D4/q F4/e G4/e | G4/dh F4/q | G4/h G4/q G4/q | G4/w | ' +
        'R/h G3/q G3/q | Bb3/e G3/dh R/e | R/e G3/e C#4/e C4/h Bb3/e | R/e G3/q G3/h R/e | ' +
        'C4/h R/h |'
      ],
      [
        'Средняя часть',
        'D | D | C | G | D | D | C | G',
        'A4/h A4/q G4/q | F#4/w | G4/h F4/q C4/q | Bb4/q G4/dh | ' +
        'A4/h A4/q G4/q | F#4/w | G4/h F4/q C4/q | Bb4/q G4/dh |'
      ],
      [
        'Заключительный куплет',
        'G | C | G | C | G | C | C | C | C | G | C | G | C',
        'D4/h D4/q F4/e G4/e | G4/dh F4/q | D4/h D4/q F4/e G4/e | G4/dh F4/q | ' +
        'D4/h D4/q F4/e G4/e | G4/dh F4/q | G4/h G4/q G4/q | G4/w | ' +
        'R/h G3/q G3/q | Bb3/e G3/dh R/e | R/e G3/e C#4/e C4/h Bb3/e | R/e G3/q G3/h R/e | ' +
        'G3/w |'
      ]
    ]
  },
  'friends': {
    source: 'https://udel.edu/~mm/beatles/music/midi/',
    parts: [
      [
        'Куплет',
        'E B | C♯m F♯m | F♯m B | E | E B | F♯m | F♯m B | E',
        'G#4/e A4/e B4/e B4/q A4/e G#4/e F#4/e | R/e G#4/e A4/e A4/q A4/e A4/e G#4/e | R/e F#4/e F#4/e F#4/q E4/e F#4/e G#4/e | E4/h R/h | ' +
        'G#4/e A4/e B4/e B4/q A4/e G#4/e F#4/e | R/e G#4/e A4/e A4/q A4/e A4/q | G#4/e F#4/e F#4/e F#4/q E4/e F#4/e G#4/e | E4/h R/h |'
      ],
      [
        'Припев',
        'D | D A | E | D A | E | D A | E',
        'R/dq B4/q E4/e G#4/e F#4/e | R/e E4/e E4/e E4/q E4/e E4/e E4/e | R/dq B4/q E4/e G#4/e F#4/e | R/e E4/e E4/e E4/q E4/e E4/e E4/e | ' +
        'R/dq B4/q E4/e G#4/e F#4/e | R/e E4/e E4/e E4/q E4/e E4/e E4/e | E4/h R/h |'
      ],
      [
        'Диалог',
        'C♯m | C♯m | A | E D | C♯m | C♯m | A | E D | E',
        'R/h G#4/q B4/q | E5/h E5/e E5/dq | Eb5/e C#5/dh E4/e | G#4/q G#4/q F#4/e G#4/e F#4/e E4/e | ' +
        'R/h G#4/e B4/dq | E5/h E5/e E5/dq | Eb5/e C#5/dh E4/e | G#4/q G#4/q F#4/e G#4/e F#4/e E4/e | ' +
        'E4/h R/h |'
      ],
      [
        'Припев',
        'D | D A | E | D A | E | D A | E',
        'R/dq B4/q E4/e G#4/e F#4/e | R/e E4/e E4/e E4/q E4/e E4/e E4/e | R/dq B4/q E4/e G#4/e F#4/e | R/e E4/e E4/e E4/q E4/e E4/e E4/e | ' +
        'R/dq B4/q E4/e G#4/e F#4/e | R/e E4/e E4/e E4/q E4/e E4/e E4/e | E4/h R/h |'
      ]
    ]
  },
  'stand-by-me': {
    source: 'https://midicollection.com/song/85194/ben-e-king-stand-by-me',
    parts: [
      [
        'Куплет',
        'A | A | A | F♯m | F♯m | D | E | A | A | A | A | F♯m | F♯m | D | E | A | A',
        'R/h R/e C#4/e E4/e F#4/e | R/dh C#4/e E4/e | E4/h R/h | R/dq A3/s B3/s C#4/de A3/s B3/de A3/s | ' +
        'R/h R/e A3/e B3/e C#4/e | B3/s A3/h R/s A3/e C#4/e B3/e | R/e A3/dq R/s A3/s B3/de B3/de | A3/w | ' +
        'R/h R/e C#4/e E4/s F#4/s E4/e | R/h R/e C#4/e E4/e F#4/e | R/dq R/s A3/e C#4/s B3/q A3/s B3/s | C#4/h R/e A3/e B3/q | ' +
        'A3/h R/e A3/e B3/de C#4/s | B3/s A3/h R/s A3/e C#4/e B3/e | R/h R/e C#4/e B3/e A3/e | R/e A3/dh R/e | ' +
        'A3/h R/h |'
      ],
      [
        'Припев',
        'A | A | A | F♯m | F♯m | D | E | A | A',
        'F#4/e E4/e E4/q A4/e G#4/e G#4/q | F#4/e E4/e F#4/dq E4/q F#4/e | R/dq C#4/e C#4/de B3/de A3/s B3/s | R/s C#4/h R/e B3/q A3/s | ' +
        'R/h R/e B3/s C#4/q R/s | B3/e A3/dh R/e | R/q C#4/e B3/q A3/dq | R/q C#4/e B3/q R/s A3/q R/s | ' +
        'A3/w |'
      ]
    ]
  },
  'someone-like-you': {
    source: 'https://midicollection.com/song/70014/adele-someone-like-you',
    version: 'Два начальных куплета поются по одной записи. В припеве бас меняется каждые две доли.',
    parts: [
      [
        'Куплет',
        'A | A | E/G♯ | F♯m | D | A | E/G♯ | F♯m | D | A | E/G♯ | F♯m | D',
        'R/dh E4/q | R/e C#4/h R/e B3/s A3/de | F#3/q E4/s E4/e C#4/q R/s B3/s A3/de | F#3/q E4/e E4/s C#4/q R/s B3/s A3/de | ' +
        'F#3/q E4/s E4/e C#4/q B3/q A3/s | R/de E4/q C#4/q R/s B3/s A3/de | F#4/q C#4/q A3/q R/s B3/e A3/s | F#3/e F#3/s A3/de F#3/dq R/s F#3/s F#3/s F#3/s | ' +
        'B3/s A3/s B3/q C#4/h E4/e | R/q C#4/dq R/s F#4/de E4/s E4/s | R/de E4/s D4/s C#4/dq R/s C#4/s C#4/de | F#3/e F#3/s A3/q F#3/e E3/q E3/s F#3/e | ' +
        'B3/q R/s B3/s A3/s B3/de C#4/dq |'
      ],
      [
        'Переход',
        'E F♯m | D | E F♯m | D E',
        'B4/s C#4/s C#4/s C#4/e B4/s B4/s A4/s B4/e B4/s A4/s B4/s A4/s A4/s A4/s | R/e B4/s A4/s B4/s A4/s B4/de A4/s B4/s A4/s B4/s A4/s A4/s A4/s | B4/s C#4/s C#4/s C#4/s C#4/de B4/s B4/s A4/s B4/s A4/s B4/s A4/s B4/s C#4/s | F#4/q R/s A4/s B4/s A4/s B4/q C#4/q |'
      ],
      [
        'Припев',
        'A E | F♯m D | A E | F♯m D | A E | F♯m D | A E | F♯m D | A E | F♯m D',
        'R/s A4/s A4/s A4/e G#4/e G#4/e F#4/de G#4/s G#4/e A4/s | R/s F#4/h R/de F#4/e G#4/e | A4/s E4/e E4/e G#4/e G#4/dq A4/de | F#4/h A4/q C#5/e C#5/e | ' +
        'C#5/s C#5/q E5/e C#5/q R/s D5/s C#5/s B4/s A4/s | C#5/e C#5/de C#5/e A4/s F#4/q A4/s A4/e A4/s | A4/de E4/s E4/de E4/s F#4/s E4/e E4/s F#4/de F#4/s | R/s F#4/h R/de A4/s A4/e A4/s | ' +
        'A4/de E4/s E4/de E4/s E4/s C#4/e C#4/s C#4/e B3/s A3/s | R/s A3/dq R/s B3/e C#4/dq |'
      ],
      [
        'Средняя часть',
        'E | F♯m | D | Bm C♯m | D E',
        'A3/s A3/e E4/s B3/e B3/e A3/s A3/e E4/s C#4/e C#4/s C#4/s | C#4/s C#4/e C#4/s C#4/e C#4/e D4/s C#4/e C#4/s C#4/q | A3/de E4/s B3/e A3/dq C#4/s C#4/de | B3/h B3/q C#4/q | ' +
        'A3/w |'
      ],
      [
        'Возвращение припева',
        'A E | F♯m D | A E | F♯m D | A E | F♯m D | A E | F♯m D | A E | F♯m D',
        'R/s A4/s A4/s A4/e G#4/e G#4/e F#4/de G#4/s G#4/e A4/s | R/s F#4/h R/de F#4/e G#4/e | A4/s E4/e E4/e G#4/e G#4/dq A4/de | F#4/h A4/q C#5/e C#5/e | ' +
        'C#5/s C#5/q E5/e C#5/q R/s D5/s C#5/s B4/s A4/s | C#5/e C#5/de C#5/e A4/s F#4/q A4/s A4/e A4/s | A4/de E4/s E4/de E4/s F#4/s E4/e E4/s F#4/de F#4/s | R/s F#4/h R/de A4/s A4/e A4/s | ' +
        'A4/de E4/s E4/de E4/s E4/s C#4/e C#4/s C#4/e B3/s A3/s | A4/w |'
      ]
    ]
  },
  'heavens-door': {
    source: 'https://melodicnotes.com/song/guns-n-roses-knock-knock-on-heaven-s-door-11960/',
    version: 'Упрощённая тема с вариантами фразировки из исполнения Guns N’ Roses.',
    parts: [
      [
        'Куплет',
        'G D | Am | G D | C | G D | Am | G D | C',
        'B4/q B4/e B4/e A4/q A4/e G4/e | A4/w | B4/q B4/e B4/e A4/q A4/e G4/e | G4/q E4/dh | ' +
        'B4/q B4/e B4/e A4/q A4/e G4/e | A4/w | B4/q B4/e B4/e A4/q A4/e G4/e | G4/q E4/dh |'
      ],
      [
        'Припев',
        'G D | Am | G D | C | G D | Am | G D | C',
        'B4/q B4/q B4/e B4/e A4/e G4/e | A4/w | B4/q B4/q B4/e B4/e A4/e G4/e | G4/h E4/h | ' +
        'B4/q B4/q B4/e B4/e A4/e G4/e | A4/w | B4/q B4/q B4/e B4/e A4/e G4/e | G4/w |'
      ]
    ]
  },
  'scientist': {
    source: 'https://www.pianokeyboardnotes.com/the-scientist-piano.html',
    version: 'Два куплета поются по одной записи. После последнего припева сыграй завершение.',
    parts: [
      [
        'Куплет',
        'Dm7 | B♭ | F | Fsus2 | Dm7 | B♭ | F | Fsus2',
        'F4/e G4/e F4/e C5/dq A4/q | F4/e G4/e F4/e C5/dq A4/q | C4/e F4/e G4/e F4/e A4/q A4/q | A4/e A4/dq G4/q F4/q | ' +
        'F4/e G4/e F4/e C5/dq A4/q | F4/e G4/e F4/e C5/dq A4/q | F4/e G4/e F4/e A4/dq A4/q | A4/e A4/dq G4/q F4/q |'
      ],
      [
        'Припев',
        'B♭ | B♭ | F | Fsus2 | B♭ | B♭ | F | C | C7 | F',
        'F5/q D5/e C5/e F5/h | D5/q C5/q F5/q D5/q | A4/q C5/e A4/e D5/h | A4/q A4/q A4/q G4/e F4/e | ' +
        'F5/q D5/e C5/e F5/h | D5/q C5/q F5/q D5/q | A4/e A4/e C5/e A4/e D5/h | A4/q A4/q A4/e G4/e F4/e E4/e | ' +
        'Bb4/q Bb4/q Bb4/q Bb4/q | A4/q G4/q F4/h |'
      ],
      [
        'Инструментальное завершение',
        'Dm7 | B♭ | F | Fsus2 | F',
        'F4/q A4/q C5/q A4/q | F4/q Bb4/q C5/q Bb4/q | F4/q A4/q C5/q A4/q | F4/q G4/q C5/q G4/q | ' +
        'F4/w |'
      ]
    ]
  },
  'lion': {
    source: 'https://melodicnotes.com/song/elton-john-can-you-feel-the-love-tonight-205/',
    version: 'Песенная версия для двух рук в до мажоре.',
    parts: [
      [
        'Куплет',
        'F C | F C | F C | G | F C | F C | F C | G | F C | F C | F C | G | F C | F C | Dm C | F G',
        'A4/q B4/q C5/e D5/e C5/e G4/e | G4/h R/h | A4/q B4/q C5/e D5/e C5/q | D5/h R/h | ' +
        'A4/q B4/q C5/e D5/e C5/e G4/e | A4/w | E5/q F5/q E5/e C5/e E5/e D5/e | D5/h R/h | ' +
        'A4/q B4/q C5/e D5/e C5/e G4/e | G4/h R/h | A4/q B4/q C5/e D5/e C5/q | D5/h R/h | ' +
        'A4/q B4/q C5/e G4/e G4/e G4/e | G5/q E5/q C5/h | F5/q E5/q D5/q E5/q | D5/h R/h |'
      ],
      [
        'Припев',
        'C G | Am F | C F | D G | F C | Am F | Dm C | F G | C G | Am F | C F | D G | F C | Am F | Dm C | F G | C',
        'G4/q G5/q E5/e D5/e G5/q | E5/q A4/q A4/h | C5/q E5/q F5/q E5/q | D5/w | ' +
        'A4/q B4/q C5/e G4/e G4/e G4/e | G5/q E5/q C5/e C5/e A4/q | G5/q E5/q C5/q E5/q | D5/w | ' +
        'G4/q G5/q E5/e D5/e G5/q | E5/q C5/q A4/h | G4/q E5/q F5/q E5/q | D5/w | ' +
        'A4/q B4/q C5/e G4/e G4/e G4/e | G5/e G5/e E5/e E5/e C5/q C5/q | A4/h G4/q F5/q | E5/q D5/q C5/h | ' +
        'C5/w |'
      ]
    ]
  },
  'aladdin': {
    source: 'https://www.pianokeyboardnotes.com/a-whole-new-world-piano.html',
    version: 'Обе партии дуэта сведены в одну линию без смены тональности.',
    parts: [
      [
        'Куплет',
        'D A | D | D A | D | G A | Bm | G A | D | D A | D | D A | D | G A | Bm | G A | D',
        'F#4/q E4/q G4/e F#4/dq | D4/h A3/h | F#4/q E4/e G4/e F#4/q D4/q | F#4/dq E4/h R/e | ' +
        'E4/e Eb4/q F#4/e E4/q C#4/e E4/e | D4/q C#4/q D4/h | B3/e C#4/q E4/e D4/e A3/dq | D4/w | ' +
        'F#4/q E4/q G4/e F#4/dq | D4/h A3/h | F#4/q E4/e G4/e F#4/q D4/q | F#4/dq E4/h R/e | ' +
        'E4/e Eb4/q F#4/e E4/q C#4/e E4/e | D4/q C#4/q D4/h | B3/e C#4/q E4/e D4/q F#4/q | F#4/w |'
      ],
      [
        'Припев',
        'G A | D | G A | D | G A | Bm | G A | D | G A | D | G A | D | G A | Bm | G A | D',
        'F#4/q G4/q B4/q A4/q | A4/w | F#4/q G4/q B4/q A4/e E4/e | G4/q F#4/q F#4/h | ' +
        'F#4/e G4/e A4/e C#5/q B4/q A4/e | D4/q C#5/q D5/e A4/dq | D4/e F#4/e A4/e E4/e D4/e D4/q E4/e | D4/e F#4/q E4/e D4/e B3/e D4/e E4/e | ' +
        'F#4/q G4/q B4/q A4/q | A4/w | F#4/q G4/q B4/q A4/e E4/e | G4/q F#4/q F#4/h | ' +
        'F#4/e G4/e A4/e C#5/q B4/q A4/e | D4/q C#5/q D5/e A4/dq | D4/e F#4/e E4/q D4/e E4/e G4/e F#4/e | E4/q C#4/q D4/h |'
      ]
    ]
  },
  'hakuna': {
    source: 'https://www.thepianonotes.com/hakuna-matata-the-lion-king-disney-easy-letter-notes/',
    version: 'Песенные части без разговорных сцен.',
    parts: [
      [
        'Главная тема',
        'C | F | C | G7 | Am | D | F G | C',
        'D5/e Eb5/e D5/q Eb5/e D5/e C5/q | A4/dq C5/e C5/e A4/e C5/e D5/e | D5/e Eb5/e D5/q Eb5/e D5/e C5/q | A4/q C5/q Eb5/e D5/e D5/q | ' +
        'E4/q G4/q G4/q A4/e A4/e | G4/q E4/q D4/e C4/e D4/e E4/e | E5/q E5/e D5/e C5/q C5/e D5/e | D5/e Eb5/e D5/q Eb5/e D5/e C5/q |'
      ],
      [
        'Куплет с перекличкой',
        'B♭ | C | B♭ | C | E♭ | F | C | G | B♭ | F | C | E♭ | F | G | G7 | C',
        'Bb4/q A4/e G4/e F4/q G4/q | G4/dh F4/q | Bb4/q A4/e G4/e F4/q G4/q | C4/dh F4/q | ' +
        'Bb4/q Bb4/e Bb4/e Bb4/e Bb4/e Bb4/e Bb4/e | Bb4/e C5/e C5/e C5/dq C5/e C5/e | C5/e C5/e C5/e C5/q C5/e C5/e C5/e | D5/q D5/e D5/dq D5/e D5/e | ' +
        'D5/e D5/e D5/q D5/h | R/q C5/e C5/e C5/q A4/q | G4/dh G4/e F4/e | Bb4/dh Bb4/e Bb4/e | ' +
        'C5/q C5/e C5/e C5/q D5/q | D5/w | E5/q E5/q D5/q D5/q | C5/w |'
      ],
      [
        'Возвращение темы',
        'C | F | C | G7 | Am | D | F G | C',
        'D5/e Eb5/e D5/q Eb5/e D5/e C5/q | A4/dq C5/e C5/e A4/e C5/e D5/e | D5/e Eb5/e D5/q Eb5/e D5/e C5/q | A4/q C5/q Eb5/e D5/e D5/q | ' +
        'E4/q G4/q G4/q A4/e A4/e | G4/q E4/q D4/e C4/e D4/e E4/e | E5/q E5/e D5/e C5/q C5/e D5/e | D5/e Eb5/e D5/q Eb5/e D5/e C5/q |'
      ]
    ]
  }
};
