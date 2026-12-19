const snapshots = import.meta.glob<string>('../../../../demos/*/docker/*.out.txt', {
  query: '?raw', import: 'default', eager: true,
})

type EvidenceKind = 'inventory' | 'session' | 'assert'

export function dockerEvidence(product: string, kind: EvidenceKind | `native.${EvidenceKind}`): string {
  return snapshots[`../../../../demos/${product}/docker/${kind}.out.txt`] ?? ''
}
