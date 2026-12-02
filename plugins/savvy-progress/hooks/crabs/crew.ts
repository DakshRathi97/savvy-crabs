// Who wears what. Every agent type has an accent (its
// label, bar and costume trim), a symbol for the terminal and an outfit. All accents have
// the same brightness, so a label reads as well on a light panel as on a dark one.
import * as hand from './hands'
import * as hat from './hats'
import { GREEN, RED, SLATE, STRAW, VIOLET } from './pixels'
import { colorOf } from './tiers'
import type { Hat } from './hats'
import type { Prop } from './hands'
import type { Paint } from './pixels'
import type { CapName } from './terminal'

export type Outfit = {
  hat?: Hat
  /** In the raised right claw, with which it swings. */
  right?: Prop
  /** Beside the body, the right claw at rest on it. */
  low?: Prop
  left?: Prop
  front?: Prop
  back?: Prop
}

export type Member = { type: string; color: string; glyph: string; cap: CapName; outfit: Outfit }

export const ACCENTS = [
  '#D15353', '#CA5C37', '#AE6E2E', '#957A28', '#818122', '#6E8624', '#588A25', '#408E26',
  '#269026', '#268F40', '#268E5A', '#258C73', '#258A8A', '#2C87A5', '#3680CA', '#5A79D3',
  '#7272D9', '#866BD8', '#9B62D5', '#B254D2', '#CC3DCC', '#CE46AC', '#D04C8E', '#D15171',
] as const

export const wear = (o: Outfit) => (c: Paint): void => {
  o.back?.(c)
  c.body(o.right ? -4 : 0, o.right ? 'it' : undefined)
  o.hat?.(c)
  o.left?.(c)
  o.front?.(c)
  o.low?.(c)
  o.right?.(c)
}

const member = (type: string, color: string, glyph: string, cap: CapName, outfit: Outfit): Member => ({ type, color, glyph, cap, outfit })

const security = (name: string, color: string, glyph: string, cap: CapName, outfit: Outfit) => member(`claude-security:${name}`, color, glyph, cap, outfit)
const modern = (name: string, color: string, glyph: string, outfit: Outfit) =>
  member(`code-modernization:${name}`, color, glyph, 'aviator', { hat: hat.aviatorCap, ...outfit })
const review = (name: string, color: string, glyph: string, outfit: Outfit) =>
  member(`pr-review-toolkit:${name}`, color, glyph, 'eyeshade', { hat: hat.eyeshade, ...outfit })
const feature = (name: string, color: string, glyph: string, outfit: Outfit) => member(`feature-dev:${name}`, color, glyph, 'hood', { hat: hat.hood, ...outfit })
const proof = (name: string, color: string, glyph: string, outfit: Outfit) => member(`math-proof:${name}`, color, glyph, 'hair', { hat: hat.wildHair, ...outfit })
const plugin = (name: string, color: string, glyph: string, outfit: Outfit) => member(`plugin-dev:${name}`, color, glyph, 'plug', { hat: hat.plugHat, ...outfit })
const sdk = (name: string, color: string, glyph: string, outfit: Outfit) =>
  member(`agent-sdk-dev:${name}`, color, glyph, 'screen', { hat: hat.terminalHat, ...outfit })
const savvy = (tier: string, glyph: string, cap: CapName, outfit: Outfit) => member(`savvy-${tier}`, colorOf(tier), glyph, cap, outfit)
const cave = (name: string, color: string, glyph: string, outfit: Outfit) => member(`cavecrew-${name}`, color, glyph, 'cave', { hat: hat.caveHair, ...outfit })

const officer = { hat: hat.officerCap, front: hand.starBadge }
const keep = { hat: hat.castleHelm }
const medic = { hat: hat.medicCap, front: hand.bandAid }
const scanner = { hat: hat.scannerCap }

/** Every type with a costume of its own, under the name Claude Code spawns it by. */
export const CREW: readonly Member[] = [
  // The session itself, at the head of the panel.
  member('main', '#CA5C37', '●', 'none', { back: hand.capeIn(RED), front: hand.chestStar }),
  // Built into Claude Code.
  member('general-purpose', '#3680CA', '◆', 'ball', { hat: hat.ballCap, right: hand.wrench, left: hand.toolbox }),
  member('claude', '#CA5C37', '♛', 'crown', { hat: hat.crown, right: hand.sceptre, back: hand.capeIn(VIOLET) }),
  member('Explore', '#957A28', '⚑', 'explore', { hat: hat.tricorne, right: hand.cutlass, left: hand.treasureMap, front: hand.eyePatch }),
  member('Plan', '#258A8A', '▤', 'flat', { hat: hat.flatCap, right: hand.pencil, left: hand.blueprint, front: hand.roundGlasses }),
  member('claude-code-guide', '#7272D9', '?', 'mortarboard', { hat: hat.mortarboard, right: hand.questionSign, left: hand.openBook }),
  member('statusline-setup', '#D04C8E', '▬', 'painter', { hat: hat.painterCap, right: hand.roller, left: hand.statusTile }),
  member('web-fetch', '#2C87A5', '@', 'headset', { hat: hat.headset, right: hand.globe, left: hand.webPage }),
  member('fork', '#9B62D5', 'Ψ', 'fork', { back: hand.twin, right: hand.dinnerFork, hat: hat.forkAntennae }),
  member('teammate', '#268F40', '◇', 'band', { hat: hat.sweatband, right: hand.pennant, left: hand.football, front: hand.jersey }),
  member('workflow-subagent', '#588A25', '⊛', 'robot', { hat: hat.gearHelm, right: hand.relayBaton, left: hand.gear }),
  member('worker', '#AE6E2E', '▲', 'work', { hat: hat.workCap, low: hand.shovel, front: hand.hiVis }),
  member('comment-thread-analyst', '#258C73', '»', 'beanie', { hat: hat.beanie, right: hand.spool, left: hand.bubbleDots }),

  // savvy-flow's workers: a marching band. The heavy tier plays the heaviest instrument.
  savvy('fable', '♚', 'bearskin', { hat: hat.bearskin, right: hand.mace, front: hand.bandCoat }),
  savvy('heavy', '♭', 'shako', { back: hand.sousaphone, hat: hat.shako, front: hand.both(hand.bandCoat, hand.sousaphoneCoil) }),
  savvy('careful', '♬', 'shako', { hat: hat.shako, front: hand.both(hand.bandCoat, hand.snareDrum) }),
  savvy('medium', '♫', 'shako', { hat: hat.shako, right: hand.fanfare, front: hand.bandCoat }),
  savvy('light', '♩', 'shako', { hat: hat.shako, front: hand.both(hand.bandCoat, hand.piccolo) }),

  // The cave crew.
  cave('investigator', '#CA5C37', '☼', { right: hand.torch, left: hand.pawPrint }),
  cave('builder', '#957A28', '⌂', { right: hand.club, left: hand.stoneWheel }),
  cave('reviewer', '#818122', '▯', { right: hand.boneChisel, left: hand.tablet }),

  // claude-security: the guard, its keep, its medics and its scanners.
  security('claude-security', '#5A79D3', '◈', 'officer', { ...officer, right: hand.walkie, left: hand.shield, front: undefined }),
  security('explore', '#2C87A5', '◎', 'officer', { ...officer, right: hand.flashlight, left: hand.keyRing }),
  security('finding-explainer', '#D04C8E', '!', 'officer', { ...officer, right: hand.megaphone, left: hand.noticeCard }),
  security('attack-surface-redactor', '#AE6E2E', '▰', 'castle', { ...keep, right: hand.marker, left: hand.redactedSheet }),
  security('attack-surface-stage', '#258A8A', '◣', 'castle', { ...keep, right: hand.flag, left: hand.steps }),
  security('attack-surface-verifier', '#9B62D5', '‡', 'castle', { ...keep, right: hand.sword, left: hand.buckler }),
  security('patch-generator', '#269026', '▩', 'medic', { ...medic, right: hand.needle, left: hand.patch }),
  security('patch-verifier', '#3680CA', '≡', 'medic', { ...medic, right: hand.stamp, left: hand.threeChecks }),
  security('scan-component-researcher', '#D15353', '⊞', 'scanner', { ...scanner, right: hand.cubeUp, left: hand.cubeDown }),
  security('scan-context', '#258C73', '§', 'scanner', { ...scanner, right: hand.scroll, left: hand.bookStack }),
  security('scan-inventory', '#957A28', '▥', 'scanner', { ...scanner, right: hand.pencil, left: hand.crates }),
  security('scan-loader', '#7272D9', '↓', 'scanner', { ...scanner, right: hand.download, left: hand.jsonTile }),
  security('scan-path-checker', '#588A25', '→', 'scanner', { ...scanner, low: hand.signpost }),
  security('scan-redactor', '#818122', '▮', 'scanner', { ...scanner, front: hand.censorBar }),
  security('scan-researcher', '#D15171', 'μ', 'scanner', { ...scanner, right: hand.testTube, left: hand.microscope }),
  security('scan-sheet-researcher', '#268F40', '▦', 'scanner', { ...scanner, right: hand.steelMagnifier, left: hand.spreadsheet }),
  security('scan-verifier', '#CA5C37', '⊠', 'scanner', { ...scanner, right: hand.voteToken, left: hand.ballot }),

  // code-modernization: the flying restorers.
  modern('architecture-critic', '#D15353', 'Π', { low: hand.column, left: hand.crossCard }),
  modern('business-rules-extractor', '#2C87A5', '⊤', { right: hand.pickaxe, left: hand.gem }),
  modern('legacy-analyst', '#3680CA', '◘', { right: hand.brassMagnifier, left: hand.floppy }),
  modern('scaffolder', '#AE6E2E', '#', { low: hand.ladder, left: hand.hammer }),
  modern('security-auditor', '#957A28', '⊡', { right: hand.key, left: hand.padlock }),
  modern('test-engineer', '#268E5A', '°', { right: hand.flask, left: hand.testRack }),
  modern('uplift-migrator', '#CA5C37', '↑', { right: hand.rocket, left: hand.suitcase }),
  modern('version-delta-analyst', '#866BD8', 'Δ', { right: hand.delta, left: hand.versionTiles }),

  // pr-review-toolkit: the editors.
  review('code-reviewer', '#268F40', 'Q', { right: hand.magnifier(GREEN), left: hand.diffSheet }),
  review('code-simplifier', '#D04C8E', '%', { right: hand.scissors, left: hand.paperStrip }),
  review('comment-analyzer', '#258C73', '/', { right: hand.bubbleSlashes, left: hand.notepad }),
  review('pr-test-analyzer', '#2C87A5', '±', { right: hand.bigCheck, left: hand.clipboard }),
  review('silent-failure-hunter', '#957A28', '∅', { right: hand.bugNet, left: hand.mutedBell }),
  review('type-design-analyzer', '#CE46AC', 'T', { right: hand.setSquare, left: hand.letterTile }),

  // feature-dev: the hooded developers.
  feature('code-architect', '#268F40', 'Λ', { right: hand.dividers, left: hand.blueprintRoll }),
  feature('code-explorer', '#957A28', '×', { right: hand.lantern, left: hand.treasureMap }),
  feature('code-reviewer', '#D15353', '▽', { right: hand.funnel, left: hand.bugJar }),

  // math-proof: the professors.
  proof('math-proof-judge', '#9B62D5', '∎', { right: hand.gavel, left: hand.ledger }),
  proof('math-proof-worker', '#3680CA', 'π', { right: hand.chalk, left: hand.slatePi }),
  proof('math-proof-worker-deep', '#CA5C37', 'Σ', { right: hand.bulb, left: hand.slateSigma }),

  // plugin-dev: the plugged in.
  plugin('agent-creator', '#CE46AC', '✧', { right: hand.wand, left: hand.tinyCrab }),
  plugin('plugin-validator', '#957A28', '√', { right: hand.stampedSeal, left: hand.cordPlug }),
  plugin('skill-reviewer', '#258A8A', '☆', { right: hand.scoreCard, left: hand.closedBook }),

  // agent-sdk-dev: the terminals.
  sdk('agent-sdk-verifier-py', '#268E5A', 'S', { right: hand.snake, left: hand.checkBadge }),
  sdk('agent-sdk-verifier-ts', '#3680CA', 'τ', { right: hand.tsFlag, left: hand.tsTile }),

  // One-agent plugins.
  member('champion-kit:repo-scout', '#268E5A', '∞', 'scout', { hat: hat.scoutHat, front: hand.binoculars, low: hand.hikingStaff, left: hand.folder }),
  member('code-simplifier:code-simplifier', '#258C73', '÷', 'scarf', { hat: hat.headscarf, low: hand.broom, left: hand.bucket, front: hand.apron }),
  member('hookify:conversation-analyzer', '#AE6E2E', 'J', 'bucket', { hat: hat.bucketHat, right: hand.rod, left: hand.bubbleDots }),
]

export type Role = {
  name: string
  /** The accent of an agent called just this; any other's comes from its name. */
  color: string
  glyph: string
  cap: CapName
  /** A word of the agent's name that is, or (four letters and up) starts with, one of these. */
  words: readonly string[]
  outfit: Outfit
}

/** Outfits for agents anyone may add, told by the words of their name. */
export const ROLES: readonly Role[] = [
  {
    name: 'designer',
    color: '#D15353',
    glyph: '✱',
    cap: 'beret',
    words: [
      'design', 'ux', 'ui', 'figma', 'brand', 'illustrat', 'creativ', 'artist', 'art', 'graphic',
      'visual', 'logo', 'style', 'css',
    ],
    outfit: { hat: hat.beret, right: hand.paintbrush, left: hand.palette },
  },
  {
    name: 'tester',
    color: '#258A8A',
    glyph: '⊗',
    cap: 'goggles',
    words: ['test', 'qa', 'quality', 'e2e', 'playwright', 'cypress', 'regression'],
    outfit: { hat: hat.labGoggles, right: hand.flask, left: hand.clipboard, front: hand.labCoat },
  },
  {
    name: 'reviewer',
    color: '#D04C8E',
    glyph: '✎',
    cap: 'bowler',
    words: [
      'review', 'critic', 'lint', 'judge', 'verif', 'valid', 'check', 'inspect', 'evaluat', 'grader',
      'compar',
    ],
    outfit: { hat: hat.bowler, right: hand.redPen, left: hand.diffSheet, front: hand.spectacles },
  },
  {
    name: 'security',
    color: '#5A79D3',
    glyph: '⊕',
    cap: 'knight',
    words: ['secur', 'pentest', 'threat', 'vuln', 'guard', 'audit', 'auth', 'crypto', 'hack'],
    outfit: { hat: hat.knightHelm, right: hand.key, left: hand.lockShield },
  },
  {
    name: 'writer',
    color: '#588A25',
    glyph: '¶',
    cap: 'feather',
    words: [
      'writ', 'doc', 'docs', 'document', 'copy', 'copywriter', 'content', 'editor', 'blog', 'author',
      'readme', 'changelog', 'newsletter', 'story',
    ],
    outfit: { hat: hat.featherCap, right: hand.quill, left: hand.notepad },
  },
  {
    name: 'researcher',
    color: '#957A28',
    glyph: '◉',
    cap: 'pith',
    words: [
      'research', 'investigat', 'explor', 'scout', 'search', 'finder', 'discover', 'trend',
      'competitor',
    ],
    outfit: { hat: hat.pithHelmet, right: hand.tanMagnifier, left: hand.treasureMap },
  },
  {
    name: 'fixer',
    color: '#3680CA',
    glyph: '¤',
    cap: 'ball',
    words: [
      'debug', 'debugger', 'fix', 'fixer', 'bug', 'bugs', 'repair', 'patch', 'refactor', 'migrat',
      'clean', 'simplif', 'upgrade', 'maintain', 'troubleshoot', 'hotfix', 'incident', 'error',
    ],
    outfit: { hat: hat.mechanicCap, right: hand.wrench, left: hand.bugJar },
  },
  {
    name: 'data',
    color: '#9B62D5',
    glyph: '≣',
    cap: 'wizard',
    words: [
      'data', 'sql', 'database', 'db', 'etl', 'analytic', 'metric', 'bi', 'warehouse', 'statistic',
      'spreadsheet', 'excel',
    ],
    outfit: { hat: hat.wizardHat, right: hand.wand, left: hand.barChart },
  },
  {
    name: 'devops',
    color: '#2C87A5',
    glyph: '⊙',
    cap: 'captain',
    words: [
      'devops', 'deploy', 'infra', 'ci', 'cd', 'release', 'sre', 'ops', 'cloud', 'docker',
      'kubernetes', 'k8s', 'terraform', 'aws', 'gcp', 'azure', 'linux', 'network', 'server',
    ],
    outfit: { hat: hat.captainCap, right: hand.spyglass, left: hand.shipWheel },
  },
  {
    name: 'performance',
    color: '#CA5C37',
    glyph: '»',
    cap: 'band',
    words: ['perf', 'performance', 'optimi', 'speed', 'benchmark', 'profil', 'latency', 'cache'],
    outfit: { hat: hat.sweatband, right: hand.stopwatch, left: hand.lightning },
  },
  {
    name: 'conductor',
    color: '#AE6E2E',
    glyph: '♯',
    cap: 'tophat',
    words: [
      'orchestrat', 'coordinat', 'conductor', 'supervis', 'lead', 'leader', 'manager', 'director',
      'router', 'dispatch', 'chief',
    ],
    outfit: { hat: hat.ringmasterHat, right: hand.baton, left: hand.kanban, front: hand.bowTie },
  },
  {
    name: 'planner',
    color: '#268E5A',
    glyph: '☰',
    cap: 'boater',
    words: [
      'plan', 'planner', 'architect', 'product', 'roadmap', 'pm', 'project', 'requirement', 'spec',
      'strateg', 'sprint', 'task', 'ticket', 'prd',
    ],
    outfit: { hat: hat.boater, right: hand.pencil, left: hand.kanban, front: hand.necktie },
  },
  {
    name: 'translator',
    color: '#268F40',
    glyph: 'A',
    cap: 'alpine',
    words: ['translat', 'locali', 'i18n', 'l10n', 'language', 'linguist', 'grammar'],
    outfit: { hat: hat.alpineHat, right: hand.bubbleA, left: hand.letterBubble },
  },
  {
    name: 'marketer',
    color: '#CE46AC',
    glyph: '◁',
    cap: 'party',
    words: ['market', 'seo', 'growth', 'social', 'ads', 'sales', 'campaign', 'outreach', 'promo'],
    outfit: { hat: hat.partyCone, right: hand.megaphone, left: hand.giftBox },
  },
  {
    name: 'support',
    color: '#258C73',
    glyph: '☏',
    cap: 'headset',
    words: [
      'support', 'customer', 'help', 'helper', 'chat', 'chatbot', 'concierge', 'community',
      'onboarding',
    ],
    outfit: { hat: hat.headset, right: hand.heartBubble, front: hand.microphone },
  },
  {
    name: 'finance',
    color: '#6E8624',
    glyph: '$',
    cap: 'tophat',
    words: [
      'financ', 'account', 'budget', 'invoice', 'tax', 'pricing', 'billing', 'payroll', 'investor',
      'investment',
    ],
    outfit: { hat: hat.topHat, left: hand.coins, right: hand.trophy, front: hand.monocle },
  },
  {
    name: 'legal',
    color: '#866BD8',
    glyph: '⊥',
    cap: 'wig',
    words: ['legal', 'law', 'lawyer', 'contract', 'compliance', 'policy', 'privacy', 'gdpr', 'license'],
    outfit: { hat: hat.judgeWig, right: hand.scales, left: hand.ledger },
  },
  {
    name: 'teacher',
    color: '#7272D9',
    glyph: '∴',
    cap: 'mortarboard',
    words: [
      'teach', 'tutor', 'mentor', 'guide', 'explain', 'learn', 'coach', 'trainer', 'educat',
      'course', 'lesson',
    ],
    outfit: { hat: hat.mortarboard, right: hand.pointer, left: hand.apple },
  },
  {
    name: 'scribe',
    color: '#AE6E2E',
    glyph: '▭',
    cap: 'paper',
    words: [
      'memory', 'note', 'notes', 'summar', 'log', 'logger', 'record', 'scribe', 'transcript',
      'minutes', 'journal', 'archiv', 'knowledge',
    ],
    outfit: { hat: hat.paperHat, right: hand.quill, left: hand.closedBook },
  },
  {
    name: 'media',
    color: '#D15171',
    glyph: '♪',
    cap: 'cap',
    words: ['video', 'music', 'audio', 'sound', 'podcast', 'animat', 'film', 'photo', 'image', 'media'],
    outfit: { hat: hat.directorCap, right: hand.filmReel, left: hand.clapper },
  },
  {
    name: 'gamer',
    color: '#B254D2',
    glyph: '✛',
    cap: 'cat',
    words: ['game', 'gamer', 'unity', 'unreal', 'godot', '3d', 'shader', 'vr'],
    outfit: { hat: hat.catHeadset, front: hand.gamepad },
  },
  {
    name: 'mobile',
    color: '#408E26',
    glyph: '▢',
    cap: 'propeller',
    words: ['mobile', 'ios', 'android', 'swift', 'kotlin', 'flutter', 'app', 'apps'],
    outfit: { hat: hat.propellerCap, left: hand.phone, right: hand.balloon },
  },
  {
    name: 'ai',
    color: '#258A8A',
    glyph: '⌘',
    cap: 'robot',
    words: [
      'ai', 'ml', 'llm', 'model', 'models', 'prompt', 'prompts', 'neural', 'embedding', 'rag', 'nlp',
      'robot',
    ],
    outfit: { hat: hat.robotDome, left: hand.chip, right: hand.lightningUp },
  },
  {
    name: 'web',
    color: '#3680CA',
    glyph: '⊚',
    cap: 'headset',
    words: ['web', 'browser', 'scrap', 'scraper', 'crawl', 'fetch', 'http', 'api', 'apis', 'url'],
    outfit: { hat: hat.headset, right: hand.download, left: hand.webPage, front: hand.belt },
  },
  {
    name: 'developer',
    color: '#866BD8',
    glyph: '◫',
    cap: 'headphones',
    words: [
      'frontend', 'backend', 'fullstack', 'react', 'vue', 'python', 'typescript', 'javascript',
      'rust', 'golang', 'java', 'php', 'ruby', 'code', 'coder', 'program', 'implement', 'script',
      'dev', 'developer', 'engineer', 'builder', 'build',
    ],
    outfit: { hat: hat.headphones, front: hand.laptop },
  },
]

// Words that say "does the work" and little else: the rest of the name decides first.
// Words that say how well, not what.
export const NEUTRAL_WORDS: readonly string[] = ['specialist', 'expert', 'pro', 'agent', 'assistant', 'bot', 'master', 'senior', 'junior']

export const WEAK_WORDS: readonly string[] = ['code', 'coder', 'dev', 'developer', 'engineer', 'builder', 'build', 'script', 'app', 'task', 'manager', 'lead', 'leader', 'director', 'check', 'image', 'help', 'helper', 'chat']

// What tells two agents of one role apart beside their accent; `null` is nothing.
export const MARKS: readonly (Prop | null)[] = [null, hand.freckles, hand.bowTie, hand.belt, hand.heart, hand.pocket, hand.starBadge, hand.scarf]

// For a name that says nothing about the job: any of these together.
export const ANY_HATS: readonly { hat: Hat; cap: CapName; glyph: string }[] = [
  { hat: hat.propellerCap, cap: 'propeller', glyph: '●' },
  { hat: hat.partyCone, cap: 'party', glyph: '■' },
  { hat: hat.cowboyHat, cap: 'cowboy', glyph: '★' },
  { hat: hat.vikingHelm, cap: 'viking', glyph: '▼' },
  { hat: hat.flowerCrown, cap: 'flower', glyph: '✦' },
  { hat: hat.fez, cap: 'fez', glyph: '◐' },
  { hat: hat.sunHat, cap: 'boater', glyph: '○' },
  { hat: hat.bandana, cap: 'scarf', glyph: '◑' },
  { hat: hat.beanie, cap: 'beanie', glyph: '□' },
  { hat: hat.topHatIn(SLATE), cap: 'tophat', glyph: '◧' },
  { hat: hat.alpineHat, cap: 'alpine', glyph: '◨' },
  { hat: hat.beretIn(STRAW), cap: 'beret', glyph: '◒' },
]
export const ANY_RIGHT: readonly Prop[] = [hand.balloon, hand.flag, hand.lantern, hand.flower, hand.umbrella, hand.trophy, hand.iceCream, hand.wand, hand.pennant, hand.bulb]
export const ANY_LEFT: readonly Prop[] = [hand.mug, hand.giftBox, hand.closedBook, hand.football, hand.apple, hand.musicNote, hand.notepad, hand.gem, hand.coins, hand.folder]
