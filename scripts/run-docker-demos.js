import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { shellExamples } from './example-config.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const tools = process.env.HELLO_DOCKER_HOME ?? path.resolve(root, '../hello-docker')
const { collectExamples } = await import(pathToFileURL(path.resolve(tools, 'scripts/examples/collect.mjs')))
await collectExamples(root, [...shellExamples.values()], process.argv.slice(2))
