import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { severityOf } from '../diagnose-bridges/doctor-guidance.ts'
import { diagnoseSubagents } from './diagnose-subagents.ts'

function repository(files: Record<string, string> = {}): string {
	const root = mkdtempSync(join(tmpdir(), 'buddy-agent-harness-'))
	for (const [path, body] of Object.entries(files)) {
		mkdirSync(join(root, dirname(path)), { recursive: true })
		writeFileSync(join(root, path), body)
	}
	return root
}

function diagnose(root: string) {
	return diagnoseSubagents({ root, cli: 'bah' })
}

const agent = (frontmatter: string) =>
	`---\nname: reviewer\n${frontmatter}description: Reviews code.\n---\n\nReview it.`

describe('diagnoseSubagents', () => {
	it('reports one finding naming a subagent that pins a model', () => {
		const root = repository({ '.claude/agents/reviewer.md': agent('model: opus\n') })

		expect(diagnose(root)).toEqual([
			{
				path: '.claude/agents/reviewer.md',
				problem: 'pinned-model',
				detail: expect.any(String),
				repair: { command: '', instruction: expect.stringContaining('.claude/agents/reviewer.md') },
			},
		])
	})

	it('reports a full model id, quoted or not, and one under a nested directory', () => {
		const root = repository({
			'.claude/agents/a.md': agent('model: "claude-opus-5-5"\n'),
			'.claude/agents/team/b.md': agent("model: 'sonnet' # cheaper\n"),
		})

		expect(diagnose(root).map(({ path }) => path)).toEqual(['.claude/agents/a.md', '.claude/agents/team/b.md'])
	})

	it('reads frontmatter written with CRLF line endings', () => {
		const root = repository({ '.claude/agents/a.md': agent('model: opus\n').replaceAll('\n', '\r\n') })

		expect(diagnose(root)).toHaveLength(1)
	})

	it('does not report a subagent that inherits its model or names none', () => {
		const root = repository({
			'.claude/agents/inherits.md': agent('model: inherit\n'),
			'.claude/agents/quoted.md': agent('model: "inherit"\n'),
			'.claude/agents/none.md': agent(''),
			'.claude/agents/empty.md': agent('model:\n'),
		})

		expect(diagnose(root)).toEqual([])
	})

	it('reads only the frontmatter, and only markdown files', () => {
		const root = repository({
			'.claude/agents/body.md': `${agent('')}\nmodel: opus\n`,
			'.claude/agents/bare.md': 'model: opus\n',
			'.claude/agents/notes.txt': '---\nmodel: opus\n---\n',
		})

		expect(diagnose(root)).toEqual([])
	})

	it('finds nothing in a repository with no subagent directory', () => {
		expect(diagnose(repository({ 'AGENTS.md': '# Rules' }))).toEqual([])
	})

	it('is advisory, while every other fault is an error', () => {
		expect(severityOf('pinned-model')).toBe('advisory')
		expect(severityOf('missing')).toBe('error')
		expect(severityOf('unloadable-skill')).toBe('error')
	})
})
