import { fileURLToPath } from 'node:url'
import { shellExamples, readShellExample } from '../../../../scripts/example-config.js'

const root = fileURLToPath(new URL('../../../../', import.meta.url))

interface MatrixEvidence {
  execution: 'local-wsl' | 'github-actions'
  engine: { name: 'docker' | 'podman'; version: string; rootless: boolean }
  runtime: string
  imageId: string
  command: string
  output: string
  workflowUrl: string | null
  capturedAt: string
  sourceSha: string
  toolSha: string
  sourceDirty: boolean
  toolDirty: boolean
}

export declare const data: Record<string, MatrixEvidence>
export default {
  watch: ['../../../../demos/**/*'],
  load() {
    const results: Record<string, MatrixEvidence> = {}
    for (const file of shellExamples.keys()) {
      const record = readShellExample(root, file)
      if (record) results[file] = record
    }
    return results
  },
}
