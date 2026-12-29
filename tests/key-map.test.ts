import { describe, expect, it } from 'vitest'
import { keysOf } from '../src/lib/key-map'

describe('the keyboard of the manual', () => {
  it('opens a range, and only a range', () => {
    expect(keysOf(['Q'], false)).toEqual(['q'])
    expect(keysOf(['1', '4'], false)).toEqual(['1', '2', '3', '4'])
    expect(keysOf(['F1', 'F3'], false)).toEqual(['f1', 'f2', 'f3'])
    expect(keysOf(['A', 'D'], false)).toEqual(['a', 'd'])
  })
  it('takes the last key of a pair pressed together', () => {
    expect(keysOf(['Ctrl', 'Z'], true)).toEqual(['z'])
  })
})
