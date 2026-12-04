import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { severityOf } from '../diagnose-bridges/doctor-guidance.ts'
import { type Addition, automateUserSteps } from './additions.ts'
import { diagnoseAdditions, sectionOf } from './diagnose-additions.ts'

const packageRoot = dirname(dirname(dirname(fileURLToPath(import.meta.url))))

function directory(files: Record<string, string> = {}): string {
	const root = mkdtempSync(join(tmpdir(), 'buddy-agent-harness-'))
	for (const [path, body] of Object.entries(files)) {
		mkdirSync(join(root, dirname(path)), { recursive: true })
		writeFileSync(join(root, path), body)
	}
	return root
}

const retired = `## Automate the user's steps

Run the steps yourself.`

const withRetired: Addition = { ...automateUserSteps, retired: [retired] }

function diagnose(repository: Record<string, string>, home: Record<string, string> = {}, additions?: Addition[]) {
	return diagnoseAdditions({
		root: directory(repository),
		home: directory(home),
		cli: 'bah',
		...(additions ? { additions } : {}),
	})
}

describe('automateUserSteps', () => {
	// The doctor check and the enhance skill must offer one text, or doctor calls the offered text edited.
	it('is the text the enhance skill offers', () => {
		const reference = readFileSync(join(packageRoot, 'skills/enhance/references/automate-user-steps.md'), 'utf8')
		const offered = /## Offer this text verbatim\n\n```markdown\n([\s\S]*?)\n```/.exec(reference)?.[1]
		expect(offered).toBe(automateUserSteps.current)
	})

	it('names in its text the actions that still need permission', () => {
		expect(automateUserSteps.current).toContain('outward-facing or hard to undo')
	})
})

describe('sectionOf', () => {
	it('ends a section at the next heading of the same or a higher level, and keeps its subheadings', () => {
		expect(sectionOf('## A\n\nbody\n### sub\n\nmore\n## B\n', 'A')).toBe('## A\n\nbody\n### sub\n\nmore')
		expect(sectionOf('## A\nbody\n# Top\n', 'A')).toBe('## A\nbody')
	})

	it('matches the heading whatever its case or apostrophe, and ignores a heading inside a code fence', () => {
		expect(sectionOf('## AUTOMATE THE USER’S STEPS\nx', "Automate the user's steps")).toBe(
			'## AUTOMATE THE USER’S STEPS\nx',
		)
		expect(sectionOf("```\n## Automate the user's steps\n```\n", "Automate the user's steps")).toBeUndefined()
		expect(sectionOf("### Automate the user's steps\n", "Automate the user's steps")).toBeUndefined()
	})
})

describe('diagnoseAdditions', () => {
	it('reports the section missing, with an empty path and no finding, when neither file holds it', () => {
		expect(diagnose({ 'AGENTS.md': '# Repo\n' })).toEqual({
			additions: [{ addition: 'automate-user-steps', path: '', status: 'missing' }],
			findings: [],
		})
		expect(diagnose({}).additions).toEqual([{ addition: 'automate-user-steps', path: '', status: 'missing' }])
	})

	it('reports the current text as current with whitespace changed, in either file', () => {
		const reflowed = automateUserSteps.current.replaceAll('. ', '.\n').replaceAll("'", '’')
		expect(
			diagnose(
				{ 'AGENTS.md': `# Repo\n\n${reflowed}\n\n## Next\n` },
				{ '.agents/AGENTS.md': automateUserSteps.current },
			),
		).toEqual({
			additions: [
				{ addition: 'automate-user-steps', path: 'AGENTS.md', status: 'current' },
				{ addition: 'automate-user-steps', path: '~/.agents/AGENTS.md', status: 'current' },
			],
			findings: [],
		})
	})

	it('reports a section that matches no wording as edited, and raises no finding', () => {
		expect(diagnose({ 'AGENTS.md': "## Automate the user's steps\n\nMy own words.\n" })).toEqual({
			additions: [{ addition: 'automate-user-steps', path: 'AGENTS.md', status: 'edited' }],
			findings: [],
		})
	})

	it('reports a retired wording as outdated, with an advisory finding routed to enhance', () => {
		const result = diagnose({}, { '.agents/AGENTS.md': `# Mine\n\n${retired}\n` }, [withRetired])

		expect(result.additions).toEqual([
			{ addition: 'automate-user-steps', path: '~/.agents/AGENTS.md', status: 'outdated' },
		])
		expect(result.findings).toEqual([
			{
				path: '~/.agents/AGENTS.md',
				problem: 'addition-outdated',
				detail: expect.any(String),
				repair: { command: '', instruction: expect.stringContaining('~/.agents/AGENTS.md') },
			},
		])
		expect(severityOf('addition-outdated')).toBe('advisory')
	})
})
