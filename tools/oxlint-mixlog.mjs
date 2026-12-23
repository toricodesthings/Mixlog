// The repo's own oxlint plugin: rename to tools/oxlint-<repo>.mjs and set meta.name to the repo slug.
// The first two rules are advisory ("warn"): they point at a seam worth a second look, never decide it.
const ALLOWED_AND = new Set(['dragAndDrop', 'searchAndReplace']) // domain terms that really are one thing

const exportedFunctions = (node) => {
  const d = node.declaration
  if (d?.type === 'FunctionDeclaration') return [d]
  return (d?.declarations ?? [])
    .filter((v) => (v.init?.type ?? '').endsWith('FunctionExpression'))
    .map((v) => ({ ...v.init, id: v.id }))
}

// The body only forwards its own parameters, in order, to one other function.
function forwards(fn) {
  const body = fn.body?.type === 'BlockStatement' ? fn.body.body : [{ type: 'ReturnStatement', argument: fn.body }]
  if (body.length !== 1) return false
  const call = body[0].type === 'ReturnStatement' ? body[0].argument : body[0].expression
  if (call?.type !== 'CallExpression') return false
  const params = fn.params.map((p) => p.name)
  const args = call.arguments.map((a) => a.name)
  return params.length > 0 && params.length === args.length && params.every((p, i) => p === args[i])
}

export default {
  meta: { name: 'mixlog' },
  rules: {
    'no-and-export': {
      meta: { type: 'suggestion', docs: { description: 'An exported name joined with And does two jobs: split it.' } },
      create(context) {
        return {
          ExportNamedDeclaration(node) {
            for (const fn of exportedFunctions(node)) {
              const name = fn.id?.name ?? ''
              if (/[a-z]And[A-Z]/.test(name) && !ALLOWED_AND.has(name))
                context.report({ node: fn.id ?? node, message: `${name} does two jobs; export one function per job.` })
            }
          },
        }
      },
    },
    'shortcut-format': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'A `shortcut:` comment names its limit and when to upgrade: `shortcut: <limit>, <when to upgrade>`.',
        },
      },
      create(context) {
        return {
          Program() {
            for (const comment of context.sourceCode.getAllComments()) {
              const text = comment.value.trim().replace(/^\*+\s*/, '')
              if (text.startsWith('shortcut:') && !/^shortcut: [^,]+, .+/.test(text))
                context.report({ loc: comment.loc, message: 'write `shortcut: <limit>, <when to upgrade>`.' })
            }
          },
        }
      },
    },
    'no-pass-through-export': {
      meta: {
        type: 'suggestion',
        docs: { description: 'An exported function that only forwards its arguments adds a layer, not depth.' },
      },
      create(context) {
        if (/(^|[\\/])index\.[cm]?[jt]sx?$/.test(context.physicalFilename)) return {} // index files are the module's front door
        return {
          ExportNamedDeclaration(node) {
            for (const fn of exportedFunctions(node))
              if (forwards(fn))
                context.report({
                  node: fn.id ?? node,
                  message: `${fn.id?.name ?? 'this export'} only forwards its arguments; export the callee instead.`,
                })
          },
        }
      },
    },
  },
}
