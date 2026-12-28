import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { encode, type Format } from 'clibuilder/axi'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { collapseHome, displayBinPath } from '../command-output/command-output.ts'
import { runCommand } from '../command-output/run-command.test-helper.ts'
import { automateUserSteps } from '../diagnose-additions/additions.ts'
import { type DiagnoseResult, diagnoseBridges } from './diagnose-bridges.ts'
import { buildDoctorReport, doctorCommand } from './doctor.command.ts'

vi.mock('./diagnose-bridges.ts', () => ({ diagnoseBridges: vi.fn() }))

const mockedDiagnoseBridges = vi.mocked(diagnoseBridges)
const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
const stdout = vi.spyOn(process.stdout, 'write').mockImplementation(() => true)

function run({ format = 'json', ...args }: { format?: Format; harness?: string; root?: string }): Promise<number> {
	return runCommand(doctorCommand, args, format)
}

const healthy: DiagnoseResult = {
	bridges: [{ harness: 'claude-code', path: '.claude/skills', kind: 'symlink', status: 'ok' }],
	instructions: [{ harness: 'gemini-cli', path: '.gemini/settings.json', kind: 'settings-entry', status: 'ok' }],
	globalInstructions: [],
	harnessInUse: 'unknown',
	divergence: [],
	findings: [],
}

beforeEach(() => {
	mockedDiagnoseBridges.mockReset()
	mockedDiagnoseBridges.mockReturnValue(healthy)
	stderr.mockClear()
	stdout.mockClear()
	process.exitCode = undefined
})

afterEach(() => {
	process.exitCode = undefined
})

describe('doctor command', () => {
	it('diagnoses the working directory in TOON by default', async () => {
		await run({ format: 'toon' })

		expect(mockedDiagnoseBridges).toHaveBeenCalledWith({
			root: process.cwd(),
			cli: 'buddy-agent-harness',
			home: homedir(),
			env: process.env,
		})
		expect(stdout).toHaveBeenCalledWith(expect.stringContaining('bridges[1]{harness,path,kind,status}'))
		expect(stdout).toHaveBeenCalledWith(expect.stringContaining('instructions[1]{harness,path,kind,status}'))
	})

	it('passes an explicit root and the requested harnesses through', async () => {
		await run({ format: 'json', harness: 'gemini-cli, codex', root: '/workspace' })

		expect(mockedDiagnoseBridges).toHaveBeenCalledWith({
			root: '/workspace',
			harnesses: ['gemini-cli', 'codex'],
			cli: 'buddy-agent-harness',
			home: homedir(),
			env: process.env,
		})
	})

	// The diagnosis succeeded either way; a non-zero code reads to an agent as a broken command.
	it('exits 0 whether or not it found something', async () => {
		expect(await run({ format: 'json' })).toBe(0)

		mockedDiagnoseBridges.mockReturnValue({
			bridges: [{ harness: 'claude-code', path: '.claude/skills', kind: 'file', status: 'degraded' }],
			instructions: [],
			globalInstructions: [],
			harnessInUse: 'unknown',
			divergence: [],
			findings: [
				{
					path: '.claude/skills',
					problem: 'missing',
					detail: 'found a regular file',
					repair: { command: 'bah init --copy --force', instruction: 'run `bah init --copy --force`' },
				},
			],
		})
		expect(await run({ format: 'json' })).toBe(0)
	})

	// The default is TOON, so nothing else confirms the command honors what it was asked for.
	it('encodes the report in the requested format and nothing else', async () => {
		await run({ format: 'json' })
		expect(stdout).toHaveBeenCalledWith(expect.stringContaining('"bridges":['))

		stdout.mockClear()
		await run({ format: 'text' })
		expect(stdout).toHaveBeenCalledWith(expect.stringContaining('bridges:'))
		expect(stdout).not.toHaveBeenCalledWith(expect.stringContaining('"bridges":['))
	})

	// A report a caller cannot trace back to the binary that wrote it cannot be reproduced, and the
	// home directory is collapsed so the path is publishable.
	it('names the executable that produced the report, with the home directory collapsed', async () => {
		await run({ format: 'json' })

		const bin = displayBinPath(homedir(), process.argv[1])
		expect(bin).not.toContain(homedir())
		expect(stdout).toHaveBeenCalledWith(expect.stringContaining(`"bin":${JSON.stringify(bin)}`))
	})

	// Returned rather than written: a caller that is not the process learns of the failure too.
	it('reports an unsupported harness and a failed diagnosis', async () => {
		expect(await run({ format: 'json', harness: 'aider' })).toBe(2)
		expect(JSON.parse(stdout.mock.calls.map(([value]) => String(value)).join(''))).toMatchObject({
			error: expect.stringContaining('Unsupported harness: aider'),
			code: 'unsupported-harness',
		})

		stdout.mockClear()
		mockedDiagnoseBridges.mockImplementationOnce(() => {
			throw 'unavailable'
		})
		expect(await run({ format: 'json' })).toBe(1)
		expect(JSON.parse(stdout.mock.calls.map(([value]) => String(value)).join(''))).toMatchObject({
			error: 'Harness diagnosis failed.',
			code: 'command-failed',
		})
		expect(stderr).not.toHaveBeenCalled()
		expect(process.exitCode).toBeUndefined()
	})
})

describe('a subagent that pins its model', () => {
	function fixture(agent: string): string {
		const root = mkdtempSync(join(tmpdir(), 'buddy-agent-harness-'))
		mkdirSync(join(root, '.claude/agents'), { recursive: true })
		writeFileSync(join(root, '.claude/agents/reviewer.md'), `---\nname: reviewer\n${agent}description: Reviews.\n---\n`)
		return root
	}

	async function findingsAt(root: string) {
		const code = await run({ format: 'json', root })
		const { findings } = JSON.parse(String(stdout.mock.calls.at(-1)?.[0])) as { findings: { problem: string }[] }
		// The fixture trips other families too; only this family is under test.
		return { code, findings: findings.filter(({ problem }) => problem === 'pinned-model') }
	}

	it('yields one advisory finding naming the file, and still exits 0', async () => {
		const { code, findings } = await findingsAt(fixture('model: opus\n'))

		expect(code).toBe(0)
		expect(findings).toEqual([
			expect.objectContaining({ path: '.claude/agents/reviewer.md', problem: 'pinned-model', severity: 'advisory' }),
		])
	})

	it('yields none for a subagent that inherits its model or names none', async () => {
		for (const agent of ['model: inherit\n', '']) {
			const { findings } = await findingsAt(fixture(agent))
			expect(findings).toEqual([])
		}
	})
})

describe('the additions section', () => {
	async function rowsAt(root: string) {
		const code = await run({ format: 'json', root })
		const { additions } = JSON.parse(String(stdout.mock.calls.at(-1)?.[0])) as {
			additions: { addition: string; path: string; status: string }[]
		}
		// The global file is the real home's here; only the repository's own file is under test.
		return { code, rows: additions.filter(({ path }) => path !== '~/.agents/AGENTS.md') }
	}

	it("reports a current Automate the user's steps section in AGENTS.md, and exits 0", async () => {
		const root = mkdtempSync(join(tmpdir(), 'buddy-agent-harness-'))
		writeFileSync(join(root, 'AGENTS.md'), `# Repo\n\n${automateUserSteps.current}\n`)

		const { code, rows } = await rowsAt(root)

		expect(code).toBe(0)
		expect(rows).toEqual([
			{ addition: 'automate-user-steps', path: 'AGENTS.md', status: 'current' },
			{ addition: 'tools-over-instructions', path: '', status: 'missing' },
		])
	})

	it('reports an edited section without raising a finding', async () => {
		const root = mkdtempSync(join(tmpdir(), 'buddy-agent-harness-'))
		writeFileSync(join(root, 'AGENTS.md'), "## Automate the user's steps\n\nDo it all.\n")

		const { rows } = await rowsAt(root)

		expect(rows).toEqual([
			{ addition: 'automate-user-steps', path: 'AGENTS.md', status: 'edited' },
			{ addition: 'tools-over-instructions', path: '', status: 'missing' },
		])
		expect(String(stdout.mock.calls.at(-1)?.[0])).not.toContain('addition-outdated')
	})
})

describe('the references section', () => {
	function report(): { references: unknown; findings: unknown } {
		return JSON.parse(stdout.mock.calls.map(([value]) => String(value)).join(''))
	}

	// Reported, never diagnosed: a reference is a choice someone made, so it is a section of its own
	// and the finding families are left exactly as they were.
	it('reports the references the tiers hold without turning any of them into a finding', async () => {
		const root = mkdtempSync(join(tmpdir(), 'doctor-references-'))
		mkdirSync(join(root, '.agents', 'references'), { recursive: true })
		writeFileSync(join(root, '.agents', 'references', 'testing.md'), '# Testing')

		expect(await run({ format: 'json', root })).toBe(0)

		expect(report().references).toContainEqual({
			name: 'testing',
			tier: 'repo',
			path: collapseHome(homedir(), join(root, '.agents', 'references', 'testing.md')),
			status: 'used',
		})
		expect(typeof report().findings).toBe('string')
	})

	it('gives each row the status reference list gives', async () => {
		const root = mkdtempSync(join(tmpdir(), 'doctor-references-'))
		mkdirSync(join(root, '.agents', 'references'), { recursive: true })
		writeFileSync(join(root, '.agents', 'references', 'testing.md'), '# Testing')
		writeFileSync(join(root, '.agents', 'references', 'agent-tool-output.md'), '# Rules')

		await run({ format: 'json', root })

		const rows = report().references as { name: string; path: string; status: string }[]
		const project = rows.filter(({ path }) => path.startsWith(collapseHome(homedir(), root)))
		expect(project.map(({ name, status }) => ({ name, status }))).toEqual([
			{ name: 'agent-tool-output', status: 'used' },
			{ name: 'testing', status: 'used' },
		])
	})

	it('leaves out what a plugin ships', async () => {
		const root = mkdtempSync(join(tmpdir(), 'doctor-references-'))
		writeFileSync(join(root, 'package.json'), JSON.stringify({ dependencies: { shipped: '1.0.0' } }))
		mkdirSync(join(root, 'node_modules', 'shipped', 'references'), { recursive: true })
		writeFileSync(join(root, 'node_modules', 'shipped', 'package.json'), JSON.stringify({ name: 'shipped' }))
		writeFileSync(join(root, 'node_modules', 'shipped', 'references', 'shipped-only.md'), '# Shipped')

		await run({ format: 'json', root })

		expect(JSON.stringify(report().references)).not.toContain('shipped-only')
	})

	it('states the zero outright when no layer holds a reference', async () => {
		expect(buildDoctorReport('~/bin/bah', healthy).references).toBe(
			'0 references — no layer outside the plugin tier holds one',
		)
	})
})

describe('buildDoctorReport', () => {
	it('states the healthy answer outright rather than leaving findings empty', async () => {
		expect(buildDoctorReport('~/bin/bah', { ...healthy, instructions: [] })).toEqual({
			bin: '~/bin/bah',
			bridges: healthy.bridges,
			instructions: [],
			globalInstructions: [],
			harnessInUse: 'unknown',
			additions: [],
			references: '0 references — no layer outside the plugin tier holds one',
			findings: '0 problems found — the 1 bridge resolves and the configuration around them is current',
		})
	})

	// Both sections are bridges, so a reader is not left adding two counts together.
	it('counts the instruction bridges alongside the skills bridges', async () => {
		const bridges: DiagnoseResult['bridges'] = [
			...healthy.bridges,
			{ harness: 'windsurf', path: '.windsurf/skills', kind: 'symlink', status: 'ok' },
		]

		expect(buildDoctorReport('~/bin/bah', { ...healthy, bridges })).toMatchObject({
			findings: '0 problems found — all 3 bridges resolve and the configuration around them is current',
		})
	})

	it('carries each repair on its own finding, and lists each distinct repair once in help', async () => {
		const report = buildDoctorReport('~/bin/bah', {
			bridges: [
				{ harness: 'claude-code', path: '.claude/skills', kind: 'none', status: 'missing' },
				{ harness: 'windsurf', path: '.windsurf/skills', kind: 'none', status: 'missing' },
			],
			instructions: [],
			globalInstructions: [],
			harnessInUse: 'unknown',
			divergence: [],
			findings: [
				{
					path: '.claude/skills',
					problem: 'missing',
					detail: 'no bridge at this path',
					repair: { command: 'bah init', instruction: 'run `bah init` to create the bridge' },
				},
				{
					path: '.windsurf/skills',
					problem: 'missing',
					detail: 'no bridge at this path',
					repair: { command: 'bah init', instruction: 'run `bah init` to create the bridge' },
				},
			],
		})

		// `problem` survives into the row so a caller routes on the name rather than on `detail` prose,
		// and the repair rides with it so no consumer pairs the two by position.
		const repair = { command: 'bah init', instruction: 'run `bah init` to create the bridge' }
		expect(report.findings).toEqual([
			{
				path: '.claude/skills',
				problem: 'missing',
				severity: 'error',
				cause: '',
				detail: 'no bridge at this path',
				...repair,
			},
			{
				path: '.windsurf/skills',
				problem: 'missing',
				severity: 'error',
				cause: '',
				detail: 'no bridge at this path',
				...repair,
			},
		])
		// Deduped on the pair, so two findings about two different paths share one entry while
		// keeping a row each.
		expect(report.help).toEqual([{ command: 'bah init', instruction: 'run `bah init` to create the bridge' }])
		expect(report).not.toHaveProperty('divergence')
	})

	// The wrapper this replaced read `Run ` + the repair, so a repair that was an instruction to a
	// person came out as an invitation to paste prose into a shell.
	it('wraps no repair, and keeps a judgment repair apart from a runnable one', async () => {
		const report = buildDoctorReport('~/bin/bah', {
			bridges: [{ harness: 'claude-code', path: '.claude/skills', kind: 'copy', status: 'diverged' }],
			instructions: [],
			globalInstructions: [],
			harnessInUse: 'unknown',
			divergence: [{ path: '.claude/skills', direction: 'both' }],
			findings: [
				{
					path: '.claude/skills',
					problem: 'diverged-both',
					detail: 'both sides changed',
					repair: { command: '', instruction: 'reconcile .agents/skills with .claude/skills by hand' },
				},
				{
					path: '.cursor/skills',
					problem: 'missing',
					detail: 'no bridge at this path',
					repair: { command: 'bah init', instruction: 'run `bah init` to create the bridge' },
				},
			],
		})

		expect(report.help).toEqual([
			{ command: '', instruction: 'reconcile .agents/skills with .claude/skills by hand' },
			{ command: 'bah init', instruction: 'run `bah init` to create the bridge' },
		])
		// Nothing prefixes a repair any more, and both keys are emitted even when there is no command,
		// so TOON renders `help` as one tabular section rather than degrading to a nested list.
		expect(report.help?.some((entry) => entry.instruction.startsWith('Run '))).toBe(false)
		expect(report.help?.every((entry) => 'command' in entry && 'instruction' in entry)).toBe(true)
	})

	// Two findings can only collapse when both templates ignore the path, which is what makes the
	// pair — rather than either field alone — the right dedupe key.
	it('dedupes on the whole repair, not on either field', async () => {
		const report = buildDoctorReport('~/bin/bah', {
			bridges: [],
			instructions: [],
			globalInstructions: [],
			harnessInUse: 'unknown',
			divergence: [],
			findings: [
				{
					path: '.agents/skills',
					problem: 'no-canonical',
					detail: 'no canonical directory',
					repair: { command: 'bah init', instruction: 'run `bah init` to create .agents/skills' },
				},
				{
					path: '.claude/skills',
					problem: 'missing',
					detail: 'no bridge at this path',
					repair: { command: 'bah init', instruction: 'run `bah init` to create the bridge' },
				},
				{
					path: '.cursor/skills',
					problem: 'missing',
					detail: 'no bridge at this path',
					repair: { command: 'bah init', instruction: 'run `bah init` to create the bridge' },
				},
			],
		})

		// The two `missing` findings share a repair and collapse; `no-canonical` shares the command and
		// survives on its instruction alone.
		expect(report.help).toEqual([
			{ command: 'bah init', instruction: 'run `bah init` to create .agents/skills' },
			{ command: 'bah init', instruction: 'run `bah init` to create the bridge' },
		])
	})

	// The person's view of the same two-field repair: an aligned table, and a judgment repair simply
	// leaves the command column blank rather than saying anything untrue in it.
	it('renders help as a two-column table for a person, blank where there is no command', async () => {
		const text = encode(
			buildDoctorReport('~/bin/bah', {
				bridges: [],
				instructions: [],
				globalInstructions: [],
				harnessInUse: 'unknown',
				divergence: [],
				findings: [
					{
						path: '.claude/skills',
						problem: 'missing',
						detail: 'no bridge at this path',
						repair: { command: 'bah init', instruction: 'run `bah init`' },
					},
					{
						path: 'AGENTS.local.md',
						problem: 'unread-local-override',
						detail: 'no harness reads this filename',
						repair: { command: '', instruction: 'move AGENTS.local.md to CLAUDE.local.md' },
					},
				],
			}),
			'text',
		)

		expect(text).toContain('  command   instruction')
		expect(text).toContain('  bah init  run `bah init`')
		expect(text).toContain('            move AGENTS.local.md to CLAUDE.local.md')
	})

	// Both keys on every row: with an optional key the TOON encoder drops the whole array out of
	// its tabular form into a nested list, which is worse for the consumer the default exists for.
	it('emits both columns always, so the tabular encoding does not degrade', async () => {
		const report = buildDoctorReport('~/bin/bah', {
			bridges: [],
			instructions: [],
			globalInstructions: [],
			harnessInUse: 'unknown',
			divergence: [],
			findings: [
				{
					path: 'AGENTS.local.md',
					problem: 'unread-local-override',
					detail: 'no harness reads this filename',
					repair: { command: '', instruction: 'move AGENTS.local.md to CLAUDE.local.md' },
				},
			],
		})

		expect(report.help).toEqual([{ command: '', instruction: 'move AGENTS.local.md to CLAUDE.local.md' }])
		expect(encode(report, 'toon')).toContain('help[1]{command,instruction}:')
	})

	it('carries the cause of an unloadable skill on its finding, and keeps the findings tabular', async () => {
		const report = buildDoctorReport('~/bin/bah', { ...healthy, findings: [] }, [
			{
				path: '.agents/skills/pdf/SKILL.md',
				problem: 'unloadable-skill',
				cause: 'missing-description',
				detail: 'no description',
				repair: { command: '', instruction: 'have the author write one' },
			},
			{
				path: 'AGENTS.local.md',
				problem: 'unread-local-override',
				detail: 'no harness reads this filename',
				repair: { command: '', instruction: 'move AGENTS.local.md to CLAUDE.local.md' },
			},
		])

		expect(report.findings).toEqual([
			{
				path: '.agents/skills/pdf/SKILL.md',
				problem: 'unloadable-skill',
				severity: 'error',
				cause: 'missing-description',
				detail: 'no description',
				command: '',
				instruction: 'have the author write one',
			},
			{
				path: 'AGENTS.local.md',
				problem: 'unread-local-override',
				severity: 'error',
				cause: '',
				detail: 'no harness reads this filename',
				command: '',
				instruction: 'move AGENTS.local.md to CLAUDE.local.md',
			},
		])
		expect(encode(report, 'toon')).toContain('findings[2]{path,problem,severity,cause,detail,command,instruction}:')
	})

	it('names the harness the run is under, healthy or not', async () => {
		expect(buildDoctorReport('~/bin/bah', { ...healthy, harnessInUse: 'codex' }).harnessInUse).toBe('codex')
		expect(
			buildDoctorReport('~/bin/bah', {
				...healthy,
				harnessInUse: 'codex',
				findings: [
					{ path: '.claude/skills', problem: 'missing', detail: 'none', repair: { command: '', instruction: 'x' } },
				],
			}).harnessInUse,
		).toBe('codex')
	})

	it('adds a divergence section only when a bridge has diverged', async () => {
		const report = buildDoctorReport('~/bin/bah', {
			bridges: [{ harness: 'claude-code', path: '.claude/skills', kind: 'copy', status: 'diverged' }],
			instructions: [],
			globalInstructions: [],
			harnessInUse: 'unknown',
			divergence: [{ path: '.claude/skills', direction: 'bridge' }],
			findings: [
				{
					path: '.claude/skills',
					problem: 'missing',
					detail: 'only the bridge changed',
					repair: { command: '', instruction: 'reconcile by hand' },
				},
			],
		})

		expect(report.divergence).toEqual([{ path: '.claude/skills', direction: 'bridge' }])
		// `help` is conditional too: absent, not empty, when there is nothing to repair.
		expect(buildDoctorReport('~/bin/bah', healthy)).not.toHaveProperty('help')
	})
})
