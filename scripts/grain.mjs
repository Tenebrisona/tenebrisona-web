// Draws public/grain.png: the film grain of the app, as a tile that repeats.
import sharp from 'sharp'

const SIZE = 192
const data = Buffer.alloc(SIZE * SIZE * 4)
for (let i = 0; i < data.length; i += 4) {
  const value = Math.random()
  const isPale = value > 0.5
  data.set(isPale ? [236, 226, 208] : [4, 9, 10], i)
  data[i + 3] = Math.abs(value - 0.5) * (isPale ? 26 : 76)
}
await sharp(data, { raw: { width: SIZE, height: SIZE, channels: 4 } }).png({ palette: true, colours: 24 }).toFile('public/grain.png')
