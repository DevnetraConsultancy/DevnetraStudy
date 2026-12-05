'use client';
import {
  Activity, Anchor, ArrowDownUp, ArrowLeftRight, Atom, Award, Banknote, BarChart3,
  Binary, Bird, BookMarked, BookOpen, Box, Brain, Briefcase, Building2, Calculator,
  Calendar, CalendarDays, Castle, CheckCircle2, Church, Circle, CircleDot, ClipboardList,
  Clock, CloudRain, Coins, Compass, Cpu, Crown, Dices, Divide, Droplets, Equal, Eye,
  Factory, Feather, FileCheck, FileSpreadsheet, FileText, Filter, Flag, Flame,
  FlaskConical, FlipHorizontal2, Flower2, FoldHorizontal, FunctionSquare, Gamepad2,
  Gauge, Gavel, Gem, GitBranch, GitMerge, Globe, GraduationCap, Grid2x2, Handshake,
  Hash, HeartPulse, HelpCircle, Hexagon, Hourglass, KeyRound, Landmark, Layers, Leaf,
  Library, LineChart, Link2, ListOrdered, Lock, Mail, Map, MapPin, Medal, Megaphone,
  Microscope, Mountain, Music, Navigation, Newspaper, Orbit, Palette, PawPrint, Percent,
  PieChart, Plane, Puzzle, Radical, Radio, Repeat, Rocket, Route, Ruler, Scale, Scissors,
  ScrollText, Search, Settings, Shapes, Shield, Ship, Sigma, SlidersHorizontal,
  Snowflake, Sparkles, Sprout, Square, Star, Sun, Swords, Table2, Tag, Target,
  Telescope, Tent, Thermometer, Timer, TrainFront, Trees, TrendingUp, Triangle, Trophy,
  Umbrella, Users, Variable, Vote, Wallet, Waves, Waypoints, Wheat, Wind, Wrench, Zap,
} from 'lucide-react';

// Large diverse pool to guarantee unique icons within any section/part/category
const ICON_POOL = [
  Hash, Grid2x2, Equal, Zap, Radical, TrendingUp, FunctionSquare, ListOrdered, Percent,
  Scale, Handshake, BarChart3, Binary, Clock, FlaskConical, Link2, Wrench, Droplets,
  Coins, Tag, LineChart, Gauge, TrainFront, Ship, Flag, Variable, SlidersHorizontal,
  Sigma, Compass, Mountain, Triangle, Circle, Square, Waypoints, Ruler, Box, PieChart,
  FileSpreadsheet, HelpCircle, ArrowDownUp, Dices, Calendar, Rocket, ArrowLeftRight,
  GitBranch, Filter, BookMarked, Lock, Calculator, Users, Award, CircleDot, Puzzle,
  Settings, Brain, FileText, CheckCircle2, Shapes, Layers, FlipHorizontal2,
  FoldHorizontal, Scissors, BookOpen, Trophy, Medal, CalendarDays, Landmark, Microscope,
  Palette, Swords, Map, Globe, ScrollText, Sparkles, Newspaper, Crown, Star, HeartPulse,
  Activity, GraduationCap, Music, Shield, MapPin, Gavel, Vote, Building2, Briefcase,
  Banknote, Wallet, FileCheck, ClipboardList, KeyRound, Library, Megaphone, Feather,
  Atom, Orbit, Telescope, Anchor, Plane, Trees, Leaf, Sprout, Bird, PawPrint, Flower2,
  Sun, Snowflake, CloudRain, Wind, Thermometer, Factory, Gem, Wheat, Castle, Church,
  Tent, Hourglass, Navigation, Radio, Hexagon, GitMerge, Waves, Cpu, Divide, Eye,
  Mail, Umbrella, Repeat, Target, Timer, Flame,
];

// Math: every chapter inside each section has a distinct icon
const MATH_ICONS = {
  // Sec 1: number, hcflcm, simplify, fastcalc, roots, indices, log, series
  number: Hash, hcflcm: Grid2x2, simplify: Equal, fastcalc: Zap, roots: Radical,
  indices: TrendingUp, log: FunctionSquare, series: ListOrdered,
  // Sec 2: percentage, profitloss, ratio, partnership, average, numbers, ages, mixture, chain, work, pipes
  percentage: Percent, profitloss: Banknote, ratio: Scale, partnership: Handshake,
  average: BarChart3, numbers: Binary, ages: Hourglass, mixture: FlaskConical,
  chain: Link2, work: Wrench, pipes: Droplets,
  // Sec 3: interest, discount, shares
  interest: Coins, discount: Tag, shares: LineChart,
  // Sec 4: speed, trains, boats, races
  speed: Gauge, trains: TrainFront, boats: Ship, races: Flag,
  // Sec 5: algebra, lineq, poly, quadeq, trig, heights
  algebra: Variable, lineq: SlidersHorizontal, poly: Sigma, quadeq: Divide,
  trig: Compass, heights: Mountain,
  // Sec 6: triangles, circles, quadri, coord, mens2d, mens3d
  triangles: Triangle, circles: Circle, quadri: Square, coord: Waypoints,
  mens2d: Ruler, mens3d: Box,
  // Sec 7: stats, di, ds, perm, prob
  stats: PieChart, di: FileSpreadsheet, ds: HelpCircle, perm: ArrowDownUp, prob: Dices,
  // Sec 8: clock, calendar
  clock: Clock, calendar: Calendar,
};

// Reasoning: every chapter inside each section has a distinct icon
const RSN_ICONS = {
  // Sec 1
  start: Rocket,
  // Sec 2: series, letterseries, analogy, classify, missingnum, wordseq
  series: ListOrdered, letterseries: ArrowLeftRight, analogy: GitBranch,
  classify: Filter, missingnum: Grid2x2, wordseq: ArrowDownUp,
  // Sec 3: alphabet, coding, mathops, arith
  alphabet: BookMarked, coding: Lock, mathops: Calculator, arith: Sigma,
  // Sec 4: blood, direction, ranking
  blood: Users, direction: Compass, ranking: Award,
  // Sec 5: linear, circular, puzzle, inputoutput
  linear: Waypoints, circular: CircleDot, puzzle: Puzzle, inputoutput: Cpu,
  // Sec 6: inequality, syllogism, venn, statements, critical, truth, situation, ds
  inequality: Scale, syllogism: Brain, venn: Circle, statements: FileText,
  critical: Gavel, truth: CheckCircle2, situation: Handshake, ds: HelpCircle,
  // Sec 7: clock, calendar
  clock: Clock, calendar: Calendar,
  // Sec 8: figseries, figanalogy, figclass, mirror
  figseries: Shapes, figanalogy: Layers, figclass: Hexagon, mirror: FlipHorizontal2,
  // Sec 9: paperfold, completion, counting, cubes, dotsit, construct
  paperfold: FoldHorizontal, completion: Eye, counting: Triangle, cubes: Dices,
  dotsit: Target, construct: Scissors,
};

// Polity: every chapter inside each of the 11 Parts gets a distinct semantic Lucide icon
const POLITY_ICONS = {
  // Part 1 (11)
  history: Hourglass, making: ScrollText, features: ClipboardList, preamble: BookOpen,
  union: Map, citizenship: Users, fr: Shield, dpsp: Compass, fd: FileCheck,
  amendment: Wrench, basic: Landmark,
  // Part 2 (5)
  parliamentary: Building2, federal: Layers, csrel: GitMerge, isrel: ArrowLeftRight, emergency: Flame,
  // Part 3 (11)
  president: Crown, vp: Award, pm: Star, com: Briefcase, cabcomm: Grid2x2,
  parliament: Landmark, parlcomm: ClipboardList, parlforums: Users, sc: Scale, jr: Eye, activism: Gavel,
  // Part 4 (7)
  governor: Flag, cm: Crown, scom: Briefcase, statelegis: Building2, hc: Scale, subcourts: Gavel, tribunals: FileCheck,
  // Part 5 (2)
  panchayat: Trees, municipal: Building2,
  // Part 6 (4)
  ut: MapPin, scheduled: Tent, jk: Mountain, special: Sparkles,
  // Part 7 (12)
  eci: Vote, upsc: GraduationCap, spsc: Award, fc: Coins, gst: Percent,
  ncsc: Shield, ncst: Feather, ncbc: Users, linguistic: BookMarked, cag: FileSpreadsheet,
  ag: Gavel, advgen: Scale,
  // Part 8 (9)
  niti: TrendingUp, nhrc: HeartPulse, cic: Eye, cvc: Lock, cbi: Search,
  lokpal: Scale, nia: Shield, ndma: Umbrella, othercomm: Building2,
  // Part 9 (5)
  coop: Handshake, language: BookOpen, services: Briefcase, rights: FileCheck, spclasses: Users,
  // Part 10 (11)
  parties: Flag, regional: MapPin, elections: Vote, ereforms: SlidersHorizontal,
  voting: CheckCircle2, coalition: GitMerge, antidef: Shield, pressure: Megaphone,
  integration: Globe, foreign: Compass, ncrwc: ClipboardList,
  // Part 11 (5)
  articles: ScrollText, schedules: Table2, amendments: Wrench, cases: Gavel, sources: Library,
};

// Static GK: 13 unique categories + unique per-category topic icons
const SGK_CAT_ICONS = {
  lit: BookOpen, awards: Trophy, firsts: Medal, days: CalendarDays,
  sports: Award, orgs: Landmark, sci: Microscope, cult: Palette,
  hist: Swords, india: Flag, states: Map, world: Globe, misc: Hash,
};

const SGK_TOPIC_ICONS = {
  // lit (5)
  'books-indian': BookMarked, 'books-world': Globe, 'books-ancient': ScrollText,
  autobio: Feather, 'pen-names': Tag,
  // awards (8)
  'bharat-ratna': Medal, 'nobel-india': Award, 'nobel-facts': Trophy,
  jnanpith: BookOpen, phalke: Sparkles, pulitzer: Newspaper,
  'awards-india': Star, 'awards-world': Crown,
  // firsts (3)
  'first-india': Flag, 'first-women': Crown, 'first-world': Globe,
  // days (2)
  'days-india': Calendar, 'days-world': CalendarDays,
  // sports (7)
  olympics: Trophy, cups: Award, stadiums: Landmark, players: Users,
  terms: BookOpen, 'sport-nick': Star, sportspersons: Medal,
  // orgs (6)
  'hq-world': Globe, 'hq-india': Landmark, founders: Users,
  'tech-founders': Cpu, 'rail-zones': TrainFront, 'bank-hq': Coins,
  // sci (10)
  vitamins: HeartPulse, diseases: Activity, 'si-units': Ruler, 'units-other': Gauge,
  instruments: Microscope, 'chem-names': FlaskConical, inventions: Wrench,
  discoveries: Sparkles, body: Shield, ology: GraduationCap,
  // cult (9)
  'dance-classical': Music, 'dance-folk': Feather, paintings: Palette,
  'folk-paintings': Flower2, festivals: Sparkles, monuments: Castle,
  maestros: Radio, puppetry: Shapes, 'unesco-ich': Globe,
  // hist (8)
  battles: Swords, gg: Crown, slogans: Megaphone, newspapers: Newspaper,
  religion: BookMarked, 'sikh-gurus': Shield, 'buddhist-councils': Landmark, 'inc-sessions': ScrollText,
  // india (12)
  symbols: Flag, space: Rocket, missiles: Target, mottos: Shield,
  titles: Award, dams: Droplets, 'river-cities': Waves, 'national-parks': Trees,
  'unesco-india': Landmark, 'unesco-facts': Globe, 'superlatives-india': TrendingUp, 'classical-langs': BookOpen,
  // states (8)
  'state-capitals': MapPin, 'state-formation': Calendar, 'state-animals': PawPrint,
  'state-birds': Bird, 'state-trees': Trees, 'state-flowers': Flower2,
  'state-fruit-fish': Waves, tribes: Tent,
  // world (8)
  capitals: MapPin, currency: Coins, parliaments: Landmark, 'parl-houses': Building2,
  'sobriquet-india': Tag, 'sobriquet-world': Globe, 'superlatives-world': TrendingUp, 'nat-animals': PawPrint,
  // misc (2)
  'abbr-india': Hash, 'abbr-world': Globe,
};

// Level-1 Unit icons across Math, Reasoning, Polity, Static GK
const UNIT_ICONS = {
  // Math
  arith: Calculator, adv: Compass, data: BarChart3,
  // Reasoning
  verbal: Brain, nonverbal: Shapes,
  // Polity
  const: ScrollText, govt: Landmark, bodies: Shield, dyn: Vote,
  // Static GK
  ind: Flag, cul: Palette, awd: Trophy, sciw: Microscope,
};

const BADGE_ICONS = {
  first: Target, combo: Flame, c50: Award, c200: Rocket,
  perfect: CheckCircle2, streak3: Calendar, boss: Swords, master: Crown,
};

const TAB_ICONS = {
  learn: BookOpen, notes: FileText, sheet: Sigma, practice: Target,
  games: Gamepad2, quiz: Timer, calc: Calculator,
  articles: ScrollText, cases: Scale, revise: Zap, flash: Layers, cards: Layers,
  search: Search, mock: Timer, pyq: ScrollText, plan: CalendarDays,
  review: BookMarked, mix: Dices, rev: Repeat,
};

function hashIdx(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h) % ICON_POOL.length;
}

export function ChapterIcon({ id, subject = 'math', size = 15 }) {
  const map = subject === 'rsn' ? RSN_ICONS : subject === 'polity' ? POLITY_ICONS : MATH_ICONS;
  const Icon = map[id] || ICON_POOL[hashIdx(id || 'x')];
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}

export function UnitIcon({ id, size = 14 }) {
  const Icon = UNIT_ICONS[id] || Layers;
  return <Icon size={size} strokeWidth={1.9} aria-hidden="true" />;
}

export function SgkCatIcon({ id, size = 15 }) {
  const Icon = SGK_CAT_ICONS[id] || BookOpen;
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}

export function SgkTopicIcon({ id, cat, size = 15 }) {
  const Icon = SGK_TOPIC_ICONS[id] || ICON_POOL[hashIdx((cat || '') + ':' + (id || ''))];
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}

export function BadgeIcon({ id, size = 15 }) {
  const Icon = BADGE_ICONS[id] || Award;
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}

export function TabIcon({ id, size = 13 }) {
  const Icon = TAB_ICONS[id] || BookOpen;
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}
