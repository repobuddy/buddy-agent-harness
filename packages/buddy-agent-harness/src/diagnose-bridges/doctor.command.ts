import { homedir } from 'node:os'
import type { cli } from 'clibuilder'
import { command, t } from 'clibuilder'
import { result } from 'clibuilder/axi'
import { listReferences, type ReferenceListLayerRow } from 'cyber-agentkit'
import { collapseHome, displayBinPath, fail, parseHarnessOption } from '../command-output/command-output.ts'
import { type AdditionReport, diagnoseAdditions } from '../diagnose-additions/diagnose-additions.ts'
import { type ConfigurationFinding, diagnoseConfiguration } from '../diagnose-configuration/diagnose-configuration.ts'
import { diagnoseMcp } from '../diagnose-mcp/diagnose-mcp.ts'
import { diagnoseNonstandard } from '../diagnose-nonstandard/diagnose-nonstandard.ts'
import { diagnoseSubagents } from '../diagnose-subagents/diagnose-subagents.ts'
import { diagnoseWorktrees } from '../diagnose-worktrees/diagnose-worktrees.ts'
import { referenceLayers } from '../references/references.ts'
import { type BridgeFinding, type DiagnoseResult, diagnoseBridges } from './diagnose-bridges.ts'
import {
	commandInvocation,
	type DoctorProblem,
	type RepairAction,
	type Severity,
	severityOf,
	type UnloadableSkillCause,
} from './doctor-guidance.ts'
import { GitBridgeState } from './git-bridge-state.ts'

export type DoctorReference = Pick<ReferenceListLayerRow, 'name' | 'tier' | 'path'> & { status: string }

/**
 * One finding with its own repair on the row, so a consumer pairs the two without matching against
 * `help`. Every key is always emitted — `cause` and `command` empty where there is none — since an
 * optional key would break TOON's tabular form.
 */
export type DoctorFinding = {
	path: string
	/** Routed on by a caller, rather than `detail` prose. */
	problem: DoctorProblem
	/** `advisory` questions a choice; `error` is a fault. Neither changes the exit status. */
	severity: Severity
	/** Which cause an `unloadable-skill` finding was raised for; empty for every other problem. */
	cause: UnloadableSkillCause | ''
	detail: string
} & RepairAction

export type DoctorReport = {
	bin: string
	bridges: DiagnoseResult['bridges']
	instructions: DiagnoseResult['instructions']
	globalInstructions: DiagnoseResult['globalInstructions']
	harnessInUse: DiagnoseResult['harnessInUse']
	/**
	 * Where each `AGENTS.md` section `doctor` checks for the `enhance` skill stands; a row each, so
	 * `missing` is reported rather than left out.
	 */
	additions: AdditionReport[]
	/**
	 * References the managed, project, and user tiers hold, with the status `reference list` gives;
	 * reported rather than diagnosed, since a reference is a choice, not a fault.
	 */
	references: DoctorReference[] | string
	divergence?: DiagnoseResult['divergence']
	findings: DoctorFinding[] | string
	/**
	 * Each distinct repair once, as a summary of the findings' own; `command` is always emitted, empty
	 * when there is none — an optional key would break TOON's tabular form.
	 */
	help?: RepairAction[]
}

/**
 * AXI §5: the healthy answer states the zero with context, so an agent doesn't re-run to confirm
 * nothing was wrong.
 */
export function buildDoctorReport(
	bin: string,
	result: DiagnoseResult,
	configuration: ConfigurationFinding[] = [],
	held: DoctorReference[] = [],
	additions: AdditionReport[] = [],
): DoctorReport {
	const findings: (BridgeFinding | ConfigurationFinding)[] = [...result.findings, ...configuration]
	const references = held.length ? held : '0 references — no layer outside the plugin tier holds one'
	// Counted together so a reader doesn't add up two numbers to learn that nothing is wrong.
	if (!findings.length) {
		const count = result.bridges.length + result.instructions.length
		const bridges = count === 1 ? 'the 1 bridge resolves' : `all ${count} bridges resolve`
		return {
			bin,
			bridges: result.bridges,
			instructions: result.instructions,
			globalInstructions: result.globalInstructions,
			harnessInUse: result.harnessInUse,
			additions,
			references,
			findings: `0 problems found — ${bridges} and the configuration around them is current`,
		}
	}

	return {
		bin,
		bridges: result.bridges,
		instructions: result.instructions,
		globalInstructions: result.globalInstructions,
		harnessInUse: result.harnessInUse,
		additions,
		references,
		...(result.divergence.length ? { divergence: result.divergence } : {}),
		findings: findings.map((finding) => ({
			path: finding.path,
			problem: finding.problem,
			severity: severityOf(finding.problem),
			cause: ('cause' in finding && finding.cause) || '',
			detail: finding.detail,
			command: finding.repair.command,
			instruction: finding.repair.instruction,
		})),
		// Deduped on the whole pair: several findings often share one repair, and repeating it
		// reads as more work than there is.
		help: [
			...new Map(
				findings.map((finding) => [`${finding.repair.command}\u0000${finding.repair.instruction}`, finding.repair]),
			).values(),
		],
	}
}

const doctorOptions = {
	root: {
		description: 'Repository or package directory. Defaults to the current directory.',
		type: t.string().optional(),
	},
	harness: {
		description: 'Comma-separated harnesses to check in addition to Claude Code and Cursor, e.g. codex,gemini-cli.',
		type: t.string().optional(),
	},
}

const doctorDescription =
	"Report whether this repository's harness bridges still resolve — skills into .agents/skills, instructions into AGENTS.md — and whether each harness's user-scope file loads ~/.agents/AGENTS.md. Read-only."

/** The live report `doctor` answers with, shared with the bare invocation of the CLI. */
export async function diagnoseReport(args: {
	root?: string | undefined
	harness?: string | undefined
}): Promise<DoctorReport> {
	try {
		const harnesses = parseHarnessOption(args.harness)
		const root = args.root ?? process.cwd()
		const home = homedir()
		const diagnosis = diagnoseBridges({
			root,
			...(harnesses.length ? { harnesses } : {}),
			cli: commandInvocation,
			home,
			env: process.env,
		})
		const git = new GitBridgeState(root)
		const additions = diagnoseAdditions({ root, home, cli: commandInvocation })
		const configuration = [
			...diagnoseConfiguration({ root, git, cli: commandInvocation }),
			...diagnoseMcp({ root, git, cli: commandInvocation }),
			...diagnoseNonstandard({ root, cli: commandInvocation }),
			...diagnoseWorktrees({ root, git, cli: commandInvocation }),
			...diagnoseSubagents({ root, cli: commandInvocation }),
			...additions.findings,
		]
		const { layers: rows } = listReferences(
			await referenceLayers({
				root,
				home,
				platform: process.platform,
				env: process.env,
			}),
		)
		// Resolved across every tier so each status matches `reference list`, but plugin rows are
		// left out: what a plugin ships is its own business, not a repository setting.
		const held = rows
			.filter(({ tier }) => tier !== 'plugin')
			.map(({ name, tier, path, outcome }) => ({ name, tier, path: collapseHome(home, path), status: outcome }))
		return buildDoctorReport(displayBinPath(home, process.argv[1]), diagnosis, configuration, held, additions.additions)
	} catch (error) {
		return fail(error, 'Harness diagnosis failed.')
	}
}

export const doctorCommand: cli.Command = command({
	name: 'doctor',
	description: doctorDescription,
	options: doctorOptions,
	examples: [
		{ command: 'buddy-agent-harness doctor', description: 'Check the current repository' },
		{
			command: 'buddy-agent-harness doctor --harness codex,gemini-cli',
			description: 'Also check Codex and Gemini CLI',
		},
	],
	// Exit stays 0 even with findings: a non-zero code reads to an agent as "this command
	// is broken".
	async run(args) {
		return result(await diagnoseReport(args))
	},
})
