import nspell from 'nspell'

type Request = { id: number; type: 'check'; words: string[] } | { id: number; type: 'suggest'; word: string }

let speller: ReturnType<typeof nspell> | null = null
let loading: Promise<ReturnType<typeof nspell>> | null = null

function load() {
  loading ??= Promise.all([
    fetch(`${import.meta.env.BASE_URL}dictionaries/en-US.aff`).then((response) => response.text()),
    fetch(`${import.meta.env.BASE_URL}dictionaries/en-US.dic`).then((response) => response.text()),
  ]).then(([aff, dic]) => {
    speller = nspell(aff, dic)
    return speller
  })
  return loading
}

const known = (spell: ReturnType<typeof nspell>, word: string) =>
  spell.correct(word) || spell.correct(word.toLowerCase()) || (word.length > 1 && spell.correct(word[0].toUpperCase() + word.slice(1).toLowerCase()))

self.onmessage = async (event: MessageEvent<Request>) => {
  const request = event.data
  try {
    const spell = speller ?? (await load())
    if (request.type === 'check') {
      self.postMessage({ id: request.id, wrong: request.words.filter((word) => !known(spell, word)) })
    } else {
      self.postMessage({ id: request.id, suggestions: spell.suggest(request.word).slice(0, 10) })
    }
  } catch (error) {
    self.postMessage({ id: request.id, error: error instanceof Error ? error.message : String(error) })
  }
}
