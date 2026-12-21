// Copies the committed seed file over the working database that JSON Server mutates.
import { copyFileSync } from 'node:fs'

copyFileSync('mock/db.seed.json', 'mock/db.json')
console.log('mock/db.json reset from mock/db.seed.json')
