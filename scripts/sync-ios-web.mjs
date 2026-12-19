import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'dist')
const target = join(root, 'FlintKnapping', 'Web')

rmSync(target, { recursive: true, force: true })
mkdirSync(target, { recursive: true })
cpSync(source, target, { recursive: true })
const indexPath = join(target, 'index.html')
const html = readFileSync(indexPath, 'utf8').replaceAll(' crossorigin', '')
writeFileSync(indexPath, html)
console.log('Copied the built game into FlintKnapping/Web')
