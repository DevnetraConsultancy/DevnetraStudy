'use client';
import {
  Activity, ArrowDownUp, ArrowLeftRight, Award, BarChart3, Binary, BookMarked, BookOpen,
  Box, Brain, Calculator, Calendar, CalendarDays, CheckCircle2, Circle, CircleDot, Clock,
  Coins, Compass, Crown, Dices, Divide, Droplets, Equal, Eye, FileSpreadsheet, FileText,
  Filter, Flag, Flame, FlaskConical, FlipHorizontal2, FoldHorizontal, FunctionSquare,
  Gamepad2, Gauge, GitBranch, Globe, GraduationCap, Grid2x2, Handshake, Hash, HeartPulse,
  HelpCircle, Landmark, Layers, LineChart, Link2, ListOrdered, Lock, Map, MapPin, Medal,
  Microscope, Mountain, Music, Newspaper, Palette, Percent, PieChart, Puzzle, Radical,
  Repeat, Rocket, Ruler, Scale, Scissors, ScrollText, Search, Settings, Shapes, Shield,
  Ship, Sigma, SlidersHorizontal, Sparkles, Square, Star, Swords, Table2, Tag, Target,
  Timer, TrainFront, TrendingUp, Triangle, Trophy, Users, Variable, Waypoints, Wrench, Zap,
} from 'lucide-react';

const MATH_ICONS = {
  number: Hash, hcflcm: Grid2x2, simplify: Equal, fastcalc: Zap, roots: Radical,
  indices: TrendingUp, log: FunctionSquare, series: ListOrdered,
  percentage: Percent, profitloss: TrendingUp, ratio: Scale, partnership: Handshake,
  average: BarChart3, numbers: Binary, ages: Clock, mixture: FlaskConical,
  chain: Link2, work: Wrench, pipes: Droplets,
  interest: Coins, discount: Tag, shares: LineChart,
  speed: Gauge, trains: TrainFront, boats: Ship, races: Flag,
  algebra: Variable, lineq: SlidersHorizontal, poly: Sigma, quadeq: FunctionSquare,
  trig: Compass, heights: Mountain,
  triangles: Triangle, circles: Circle, quadri: Square, coord: Waypoints,
  mens2d: Ruler, mens3d: Box,
  stats: PieChart, di: FileSpreadsheet, ds: HelpCircle, perm: ArrowDownUp, prob: Dices,
  clock: Clock, calendar: Calendar,
};

const RSN_ICONS = {
  start: Rocket, series: ListOrdered, letterseries: ArrowLeftRight, analogy: GitBranch,
  classify: Filter, missingnum: Grid2x2, wordseq: ListOrdered,
  alphabet: BookMarked, coding: Lock, mathops: Calculator, arith: Sigma,
  blood: Users, direction: Compass, ranking: Award,
  linear: ArrowLeftRight, circular: CircleDot, puzzle: Puzzle, inputoutput: Settings,
  inequality: Scale, syllogism: Brain, venn: Circle, statements: FileText,
  critical: Scale, truth: CheckCircle2, situation: Handshake, ds: HelpCircle,
  clock: Clock, calendar: Calendar,
  figseries: Shapes, figanalogy: Layers, figclass: Filter, mirror: FlipHorizontal2,
  paperfold: FoldHorizontal, completion: Puzzle, counting: Triangle, cubes: Dices,
  dotsit: CircleDot, construct: Scissors,
};

const SGK_CAT_ICONS = {
  lit: BookOpen, awards: Trophy, firsts: Medal, days: CalendarDays,
  sports: Award, orgs: Landmark, sci: Microscope, cult: Palette,
  hist: Swords, india: Flag, states: Map, world: Globe, misc: Hash,
};

const SGK_TOPIC_ICONS = {
  'books-indian': BookMarked, 'books-world': Globe, 'books-ancient': ScrollText,
  autobio: FileText, 'pen-names': Tag,
  'bharat-ratna': Medal, 'nobel-india': Award, 'nobel-facts': Trophy,
  jnanpith: BookOpen, phalke: Sparkles, pulitzer: Newspaper,
  'awards-india': Award, 'awards-world': Trophy,
  'first-india': Flag, 'first-women': Crown, 'first-world': Globe,
  'days-india': Calendar, 'days-world': CalendarDays,
  olympics: Trophy, cups: Award, stadiums: Landmark, players: Users,
  terms: BookOpen, 'sport-nick': Star, sportspersons: Medal,
  'hq-world': Globe, 'hq-india': Landmark, founders: Users,
  'tech-founders': CpuFallback, 'rail-zones': TrainFront, 'bank-hq': Coins,
  vitamins: HeartPulse, diseases: Activity, 'si-units': Ruler, 'units-other': Gauge,
  instruments: Microscope, 'chem-names': FlaskConical, inventions: Wrench,
  discoveries: Sparkles, body: HeartPulse, ology: GraduationCap,
  'dance-classical': Music, 'dance-folk': Music, paintings: Palette,
  'folk-paintings': Palette, festivals: Sparkles, monuments: Landmark,
  maestros: Music, puppetry: Shapes, 'unesco-ich': Globe,
  battles: Swords, gg: Crown, slogans: Flag, newspapers: Newspaper,
  religion: BookMarked, 'sikh-gurus': Shield, 'buddhist-councils': Landmark, 'inc-sessions': ScrollText,
  symbols: Flag, space: Rocket, missiles: Target, mottos: Shield,
  titles: Award, dams: Droplets, 'river-cities': MapPin, 'national-parks': Mountain,
  'unesco-india': Landmark, 'unesco-facts': Globe, 'superlatives-india': TrendingUp, 'classical-langs': BookOpen,
  'state-capitals': MapPin, 'state-formation': Calendar, 'state-animals': Shield,
  'state-birds': Compass, 'state-trees': Mountain, 'state-flowers': Sparkles,
  'state-fruit-fish': Droplets, tribes: Users,
  capitals: MapPin, currency: Coins, parliaments: Landmark, 'parl-houses': Landmark,
  'sobriquet-india': Tag, 'sobriquet-world': Globe, 'superlatives-world': TrendingUp, 'nat-animals': Shield,
  'abbr-india': Hash, 'abbr-world': Globe,
};

function CpuFallback(props) {
  return <Settings {...props} />;
}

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

export function ChapterIcon({ id, subject = 'math', size = 15 }) {
  const map = subject === 'rsn' ? RSN_ICONS : MATH_ICONS;
  const Icon = map[id] || (subject === 'rsn' ? Brain : Calculator);
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}

export function SgkCatIcon({ id, size = 15 }) {
  const Icon = SGK_CAT_ICONS[id] || BookOpen;
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}

export function SgkTopicIcon({ id, cat, size = 15 }) {
  const Icon = SGK_TOPIC_ICONS[id] || SGK_CAT_ICONS[cat] || BookOpen;
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}

export function BadgeIcon({ id, size = 16 }) {
  const Icon = BADGE_ICONS[id] || Award;
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}

export function TabIcon({ id, size = 14 }) {
  const Icon = TAB_ICONS[id] || BookOpen;
  return <Icon size={size} strokeWidth={1.85} aria-hidden="true" />;
}
