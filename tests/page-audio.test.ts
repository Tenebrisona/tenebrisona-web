import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { shortcutOf } from '../src/audio/shortcuts'

class Context {
  static made = 0
  state = 'running'
  constructor() {
    Context.made++
  }
  suspend = vi.fn(() => {
    this.state = 'suspended'
    return Promise.resolve()
  })
}

describe('the sound of the page', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.resetModules()
    Context.made = 0
    vi.stubGlobal('AudioContext', Context)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })
  const turn = () => ({ onLost: vi.fn() })

  it('has one context, made only when something plays', async () => {
    const { takeTurn } = await import('../src/audio/page-audio')
    expect(Context.made).toBe(0)
    expect(takeTurn(turn())).toBe(takeTurn(turn()))
    expect(Context.made).toBe(1)
  })
  it('stops who was playing, once, when another one starts', async () => {
    const { hasTurn, takeTurn } = await import('../src/audio/page-audio')
    const [table, voice] = [turn(), turn()]
    takeTurn(table)
    takeTurn(table)
    expect(table.onLost).not.toHaveBeenCalled()
    takeTurn(voice)
    expect(table.onLost).toHaveBeenCalledTimes(1)
    expect([hasTurn(table), hasTurn(voice)]).toEqual([false, true])
  })
  it('rests only after the fade, and only if nobody plays', async () => {
    const { endTurn, takeTurn } = await import('../src/audio/page-audio')
    const [table, voice] = [turn(), turn()]
    const ctx = takeTurn(table)
    endTurn(table)
    takeTurn(voice)
    vi.advanceTimersByTime(5000)
    expect(ctx.state).toBe('running')
    // Who lost the turn cannot end it for the other
    endTurn(table)
    vi.advanceTimersByTime(5000)
    expect(ctx.state).toBe('running')
    endTurn(voice)
    expect(ctx.state).toBe('running')
    vi.advanceTimersByTime(5000)
    expect(ctx.state).toBe('suspended')
    expect(voice.onLost).not.toHaveBeenCalled()
  })
})

describe('the keys of the table', () => {
  const press = (key: string, more: object = {}) => shortcutOf({ key, ctrlKey: false, metaKey: false, altKey: false, repeat: false, target: null, ...more })
  const on = (tagName: string, type = '') => ({ target: { tagName, type } as unknown as EventTarget })

  it('are the ones of the app', () => {
    expect([...'qwevrsf'].map((key) => press(key))).toEqual([1, 2, 3, 'vacuum', 'hold', 'success', 'fail'])
    expect(press('Q')).toBe(1)
    expect(press('x')).toBeNull()
  })
  it('leave the browser alone', () => {
    for (const modifier of ['ctrlKey', 'metaKey', 'altKey', 'repeat']) expect(press('r', { [modifier]: true }), modifier).toBeNull()
  })
  it('do nothing while somebody writes', () => {
    for (const target of [on('INPUT', 'text'), on('INPUT', 'search'), on('TEXTAREA'), on('SELECT'), { target: { isContentEditable: true } as unknown as EventTarget }]) expect(press('v', target)).toBeNull()
    for (const target of [on('INPUT', 'range'), on('INPUT', 'radio'), on('BUTTON')]) expect(press('v', target)).toBe('vacuum')
  })
})
