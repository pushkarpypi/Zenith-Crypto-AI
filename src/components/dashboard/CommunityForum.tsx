import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  MessageSquare,
  Heart,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
  Flame,
  Star,
  Pin,
  Tag,
  Search,
  Send,
  ChevronDown,
  ChevronUp,
  Award,
  Zap,
  AlertTriangle,
  BarChart2,
  BookOpen,
  Globe,
  Plus,
  X,
  Clock,
  Eye,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Reply {
  id: string
  authorName: string
  authorInitial: string
  authorColor: string
  content: string
  likes: number
  likedByMe: boolean
  createdAt: string
}

interface Post {
  id: string
  authorName: string
  authorInitial: string
  authorColor: string
  authorBadge?: string
  title: string
  content: string
  category: PostCategory
  tags: string[]
  likes: number
  dislikes: number
  likedByMe: boolean
  dislikedByMe: boolean
  views: number
  replies: Reply[]
  pinned?: boolean
  featured?: boolean
  createdAt: string
}

type PostCategory =
  | 'analysis'
  | 'signals'
  | 'education'
  | 'news'
  | 'discussion'
  | 'strategy'

type SortMode = 'hot' | 'new' | 'top'

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORY_META: Record<
  PostCategory,
  { label: string; color: string; bg: string; icon: React.ElementType }
> = {
  analysis: {
    label: 'Analysis',
    color: 'text-blue-400',
    bg: 'bg-blue-500/15 border-blue-500/30',
    icon: BarChart2,
  },
  signals: {
    label: 'Signals',
    color: 'text-teal-400',
    bg: 'bg-teal-500/15 border-teal-500/30',
    icon: Zap,
  },
  education: {
    label: 'Education',
    color: 'text-amber-400',
    bg: 'bg-amber-500/15 border-amber-500/30',
    icon: BookOpen,
  },
  news: {
    label: 'News',
    color: 'text-purple-400',
    bg: 'bg-purple-500/15 border-purple-500/30',
    icon: Globe,
  },
  discussion: {
    label: 'Discussion',
    color: 'text-pink-400',
    bg: 'bg-pink-500/15 border-pink-500/30',
    icon: MessageSquare,
  },
  strategy: {
    label: 'Strategy',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/15 border-emerald-500/30',
    icon: TrendingUp,
  },
}

const AUTHOR_COLORS = [
  'from-teal-500 to-cyan-500',
  'from-purple-500 to-pink-500',
  'from-amber-500 to-orange-500',
  'from-blue-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-rose-500 to-red-500',
  'from-violet-500 to-purple-500',
]

function randomColor() {
  return AUTHOR_COLORS[Math.floor(Math.random() * AUTHOR_COLORS.length)]
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

// ─── Seed data ────────────────────────────────────────────────────────────────

const SEED_POSTS: Post[] = [
  {
    id: 'seed-1',
    authorName: 'CryptoHawk',
    authorInitial: 'C',
    authorColor: 'from-teal-500 to-cyan-500',
    authorBadge: '🦅 Analyst',
    title: 'BTC breaking above $70K resistance — is the bull run confirmed?',
    content:
      'BTC has been consolidating between $65K–$70K for the past 3 weeks. On-chain data shows miner outflows decreasing, long-term holder supply at ATH, and exchange reserves at a 5-year low. If we hold $70K on a weekly close, I expect a rapid move toward $85K. Key levels to watch: $67,500 (support), $72,000 (next resistance), $85,000 (major target). What do you think — are you bullish or waiting for confirmation?',
    category: 'analysis',
    tags: ['BTC', 'bullish', 'on-chain'],
    likes: 142,
    dislikes: 8,
    likedByMe: false,
    dislikedByMe: false,
    views: 1843,
    pinned: true,
    featured: true,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    replies: [
      {
        id: 'r1',
        authorName: 'WhalWatcher',
        authorInitial: 'W',
        authorColor: 'from-blue-500 to-indigo-500',
        content:
          'Spot on. The MVRV ratio just crossed 2.5 which has historically preceded major bull legs. I am long from $68K with TP at $82K.',
        likes: 34,
        likedByMe: false,
        createdAt: new Date(Date.now() - 1.5 * 3600000).toISOString(),
      },
      {
        id: 'r2',
        authorName: 'BearCase99',
        authorInitial: 'B',
        authorColor: 'from-red-500 to-rose-500',
        content:
          'I would be cautious. Fed meeting next week could dampen risk appetite. Macro headwinds are still real. Waiting for a retest of $67K before entering.',
        likes: 21,
        likedByMe: false,
        createdAt: new Date(Date.now() - 1 * 3600000).toISOString(),
      },
    ],
  },
  {
    id: 'seed-2',
    authorName: 'AlgoTrader_X',
    authorInitial: 'A',
    authorColor: 'from-purple-500 to-pink-500',
    authorBadge: '🤖 Quant',
    title: 'ETH/BTC ratio bottoming? My model says rotation imminent',
    content:
      'The ETH/BTC pair has been in a multi-month downtrend but my momentum model is showing a reversal signal for the first time since March. ETH staking APR is rising while BTC dominance looks toppy at 55%. Historical data shows ETH tends to outperform after BTC makes new ATHs. Sharing my setup: Entry at 0.052, Stop at 0.048, Target 0.065. Risk/reward 3.25:1.',
    category: 'signals',
    tags: ['ETH', 'BTC', 'ratio', 'rotation'],
    likes: 89,
    dislikes: 12,
    likedByMe: false,
    dislikedByMe: false,
    views: 976,
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    replies: [
      {
        id: 'r3',
        authorName: 'DeFiDegen',
        authorInitial: 'D',
        authorColor: 'from-emerald-500 to-teal-500',
        content:
          'Been watching this too. ETH gas fees are also dropping which historically leads to more on-chain activity. Bullish on ETH short term.',
        likes: 18,
        likedByMe: false,
        createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
      },
    ],
  },
  {
    id: 'seed-3',
    authorName: 'RiskMaster',
    authorInitial: 'R',
    authorColor: 'from-amber-500 to-orange-500',
    authorBadge: '📚 Educator',
    title:
      'Position sizing 101: Why most traders blow accounts (and how to fix it)',
    content:
      'After reviewing 500+ paper trading sessions from this community, the #1 mistake is over-leveraging. Here is the rule: Risk no more than 1–2% of your account per trade. If you have $10,000, your max loss per trade is $100–$200. Use this formula: Position Size = (Account × Risk%) / (Entry − Stop Loss). Example: $10K × 1% = $100. Entry $50K, SL $49K = $1K range. Position = $100/$1K = 0.1 BTC. Simple, consistent, profitable long-term.',
    category: 'education',
    tags: ['risk management', 'position sizing', 'beginner'],
    likes: 267,
    dislikes: 3,
    likedByMe: false,
    dislikedByMe: false,
    views: 4210,
    featured: true,
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    replies: [
      {
        id: 'r4',
        authorName: 'NewTrader2025',
        authorInitial: 'N',
        authorColor: 'from-cyan-500 to-blue-500',
        content:
          'This is the post I needed. I blew a small account last year using 50x leverage. Starting fresh with 1% risk rule from today.',
        likes: 44,
        likedByMe: false,
        createdAt: new Date(Date.now() - 10 * 3600000).toISOString(),
      },
      {
        id: 'r5',
        authorName: 'RiskMaster',
        authorInitial: 'R',
        authorColor: 'from-amber-500 to-orange-500',
        content:
          'Welcome back! The best traders are the ones who survive long enough to learn. Stick to the rules and the profits will follow.',
        likes: 31,
        likedByMe: false,
        createdAt: new Date(Date.now() - 9 * 3600000).toISOString(),
      },
    ],
  },
  {
    id: 'seed-4',
    authorName: 'OnChainOracle',
    authorInitial: 'O',
    authorColor: 'from-violet-500 to-purple-500',
    title: 'SOL hitting multi-year high — catalysts and what comes next',
    content:
      'Solana just printed a new multi-year high above $200. Key catalysts: (1) Firedancer validator client launching on mainnet soon, (2) SOL ETF rumors circulating, (3) DePIN narrative gaining traction. On-chain: daily active addresses up 40% MoM, DEX volume surpassing ETH L2s. Targets: $230 (near-term), $280 (if BTC holds), $400 (cycle top estimate). Stop below $185.',
    category: 'analysis',
    tags: ['SOL', 'Solana', 'altcoin'],
    likes: 73,
    dislikes: 5,
    likedByMe: false,
    dislikedByMe: false,
    views: 812,
    createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
    replies: [],
  },
  {
    id: 'seed-5',
    authorName: 'MacroMind',
    authorInitial: 'M',
    authorColor: 'from-blue-500 to-indigo-500',
    authorBadge: '🌍 Macro',
    title: 'Fed dovish pivot confirmed — what it means for crypto in Q3',
    content:
      'The Fed has signalled 2 rate cuts for the remainder of the year. Historically, the 6 months following the first rate cut see crypto outperform all major asset classes by an average of 180%. The DXY is weakening. Gold is at ATHs. BTC is positioning as a macro hedge. This is the environment every crypto trader has been waiting for since 2022.',
    category: 'news',
    tags: ['macro', 'Fed', 'rates', 'bullish'],
    likes: 118,
    dislikes: 14,
    likedByMe: false,
    dislikedByMe: false,
    views: 2130,
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    replies: [
      {
        id: 'r6',
        authorName: 'SkepticalSam',
        authorInitial: 'S',
        authorColor: 'from-slate-400 to-slate-500',
        content:
          'Rate cuts are already priced in. The real question is whether the economy lands soft or hard. A recession would crush crypto regardless of Fed policy.',
        likes: 27,
        likedByMe: false,
        createdAt: new Date(Date.now() - 22 * 3600000).toISOString(),
      },
    ],
  },
]

const STORAGE_KEY = 'zenith_forum_posts'

function loadPosts(): Post[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as Post[]
  } catch {
    // ignore
  }
  return SEED_POSTS
}

function savePosts(posts: Post[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts))
  } catch {
    // ignore
  }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function CategoryBadge({ category }: { category: PostCategory }) {
  const meta = CATEGORY_META[category]
  const Icon = meta.icon
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-semibold ${meta.bg} ${meta.color}`}
    >
      <Icon className="w-3 h-3" />
      {meta.label}
    </span>
  )
}

function AuthorAvatar({
  initial,
  color,
  size = 'md',
}: {
  initial: string
  color: string
  size?: 'sm' | 'md'
}) {
  const sz = size === 'sm' ? 'w-7 h-7 text-xs' : 'w-9 h-9 text-sm'
  return (
    <div
      className={`${sz} rounded-full bg-gradient-to-br ${color} flex items-center justify-center font-bold text-white flex-shrink-0`}
    >
      {initial}
    </div>
  )
}

// ─── Reply Card ───────────────────────────────────────────────────────────────

function ReplyCard({
  reply,
  onLike,
}: {
  reply: Reply
  onLike: (id: string) => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex gap-3 pl-4 border-l-2 border-slate-700/50"
    >
      <AuthorAvatar
        initial={reply.authorInitial}
        color={reply.authorColor}
        size="sm"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-white">
            {reply.authorName}
          </span>
          <span className="text-xs text-slate-500">
            {timeAgo(reply.createdAt)}
          </span>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          {reply.content}
        </p>
        <button
          onClick={() => onLike(reply.id)}
          className={`mt-2 flex items-center gap-1 text-xs transition-colors ${
            reply.likedByMe
              ? 'text-teal-400'
              : 'text-slate-500 hover:text-teal-400'
          }`}
        >
          <Heart
            className={`w-3.5 h-3.5 ${reply.likedByMe ? 'fill-teal-400' : ''}`}
          />
          {reply.likes}
        </button>
      </div>
    </motion.div>
  )
}

// ─── Reply Form ───────────────────────────────────────────────────────────────

function ReplyForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (text: string) => void
  onCancel: () => void
}) {
  const [text, setText] = useState('')
  const submit = () => {
    if (!text.trim()) return
    onSubmit(text.trim())
    setText('')
  }
  return (
    <div className="flex gap-2 mt-3">
      <Input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a reply..."
        className="bg-slate-800/60 border-slate-700 text-white text-sm"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            submit()
          }
        }}
      />
      <Button
        size="sm"
        onClick={submit}
        disabled={!text.trim()}
        className="bg-teal-500 hover:bg-teal-400 text-black flex-shrink-0"
      >
        <Send className="w-3.5 h-3.5" />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={onCancel}
        className="text-slate-500 flex-shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </Button>
    </div>
  )
}

// ─── Post Card ────────────────────────────────────────────────────────────────

function PostCard({
  post,
  onLike,
  onDislike,
  onReplyLike,
  onAddReply,
  userName,
}: {
  post: Post
  onLike: (id: string) => void
  onDislike: (id: string) => void
  onReplyLike: (postId: string, replyId: string) => void
  onAddReply: (postId: string, text: string) => void
  userName: string
}) {
  const [expanded, setExpanded] = useState(false)
  const [showReplyForm, setShowReplyForm] = useState(false)

  const handleReply = (text: string) => {
    onAddReply(post.id, text)
    setShowReplyForm(false)
    setExpanded(true)
    toast.success('Reply posted!')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border bg-slate-900/60 transition-all hover:bg-slate-900/80 ${
        post.pinned
          ? 'border-teal-500/40'
          : post.featured
            ? 'border-amber-500/30'
            : 'border-slate-700/50'
      }`}
    >
      {/* Pin / Featured banner */}
      {(post.pinned || post.featured) && (
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-t-2xl text-xs font-semibold border-b ${
            post.pinned
              ? 'bg-teal-500/10 border-teal-500/20 text-teal-400'
              : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
          }`}
        >
          {post.pinned ? (
            <>
              <Pin className="w-3 h-3" /> Pinned Post
            </>
          ) : (
            <>
              <Star className="w-3 h-3" /> Featured
            </>
          )}
        </div>
      )}

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <AuthorAvatar initial={post.authorInitial} color={post.authorColor} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className="text-sm font-bold text-white">
                {post.authorName}
              </span>
              {post.authorBadge && (
                <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                  {post.authorBadge}
                </span>
              )}
              <span className="text-xs text-slate-500">
                {timeAgo(post.createdAt)}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <CategoryBadge category={post.category} />
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-slate-400 bg-slate-800/80 px-1.5 py-0.5 rounded flex items-center gap-1"
                >
                  <Tag className="w-2.5 h-2.5" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Title + Content */}
        <h3 className="text-base font-bold text-white mb-2 leading-snug">
          {post.title}
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
          {post.content}
        </p>

        {/* Footer actions */}
        <div className="flex items-center gap-4 mt-4">
          {/* Like */}
          <button
            onClick={() => onLike(post.id)}
            className={`flex items-center gap-1.5 text-sm transition-all ${
              post.likedByMe
                ? 'text-emerald-400'
                : 'text-slate-400 hover:text-emerald-400'
            }`}
          >
            <ThumbsUp
              className={`w-4 h-4 ${post.likedByMe ? 'fill-emerald-400' : ''}`}
            />
            {post.likes}
          </button>

          {/* Dislike */}
          <button
            onClick={() => onDislike(post.id)}
            className={`flex items-center gap-1.5 text-sm transition-all ${
              post.dislikedByMe
                ? 'text-red-400'
                : 'text-slate-400 hover:text-red-400'
            }`}
          >
            <ThumbsDown
              className={`w-4 h-4 ${post.dislikedByMe ? 'fill-red-400' : ''}`}
            />
            {post.dislikes}
          </button>

          {/* Replies toggle */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            {post.replies.length}{' '}
            {post.replies.length === 1 ? 'reply' : 'replies'}
            {expanded ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
          </button>

          {/* Views */}
          <span className="flex items-center gap-1 text-xs text-slate-500 ml-auto">
            <Eye className="w-3.5 h-3.5" />
            {post.views.toLocaleString()}
          </span>
        </div>

        {/* Reply button */}
        {!showReplyForm && (
          <button
            onClick={() => setShowReplyForm(true)}
            className="mt-3 text-xs text-teal-400 hover:text-teal-300 transition-colors flex items-center gap-1"
          >
            <Send className="w-3 h-3" /> Reply as {userName}
          </button>
        )}

        {/* Reply form */}
        <AnimatePresence>
          {showReplyForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <ReplyForm
                onSubmit={handleReply}
                onCancel={() => setShowReplyForm(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Replies section */}
      <AnimatePresence>
        {expanded && post.replies.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-3 border-t border-slate-800/50 pt-4">
              {post.replies.map((reply) => (
                <ReplyCard
                  key={reply.id}
                  reply={reply}
                  onLike={(rid) => onReplyLike(post.id, rid)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── New Post Modal ────────────────────────────────────────────────────────────

function NewPostModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void
  onSubmit: (data: {
    title: string
    content: string
    category: PostCategory
    tags: string[]
  }) => void
}) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<PostCategory>('discussion')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, '')
    if (t && !tags.includes(t) && tags.length < 5) {
      setTags([...tags, t])
      setTagInput('')
    }
  }

  const submit = () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Please fill in title and content')
      return
    }
    onSubmit({ title: title.trim(), content: content.trim(), category, tags })
    onClose()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl bg-[#0D1321] border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white">Create Post</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Category */}
          <div>
            <label className="text-xs text-slate-400 mb-2 block">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(CATEGORY_META) as PostCategory[]).map((cat) => {
                const meta = CATEGORY_META[cat]
                return (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      category === cat
                        ? `${meta.bg} ${meta.color}`
                        : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {meta.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's your topic?"
              className="bg-slate-800/60 border-slate-700 text-white"
              maxLength={120}
            />
            <div className="text-xs text-slate-600 mt-1 text-right">
              {title.length}/120
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">
              Content
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your analysis, ideas, or questions..."
              rows={6}
              maxLength={2000}
              className="w-full bg-slate-800/60 border border-slate-700 text-white text-sm rounded-xl p-3 resize-none focus:outline-none focus:ring-1 focus:ring-teal-500/50 focus:border-teal-500/50 placeholder:text-slate-600"
            />
            <div className="text-xs text-slate-600 mt-1 text-right">
              {content.length}/2000
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">
              Tags (optional, max 5)
            </label>
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="e.g. BTC"
                className="bg-slate-800/60 border-slate-700 text-white text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTag()
                  }
                }}
                maxLength={20}
              />
              <Button
                size="sm"
                onClick={addTag}
                disabled={tags.length >= 5 || !tagInput.trim()}
                className="bg-slate-700 hover:bg-slate-600 text-white"
              >
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="flex items-center gap-1 text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded-full"
                  >
                    #{t}
                    <button
                      onClick={() => setTags(tags.filter((x) => x !== t))}
                      className="text-slate-500 hover:text-red-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-800 flex justify-end gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            onClick={submit}
            disabled={!title.trim() || !content.trim()}
            className="bg-teal-500 hover:bg-teal-400 text-black font-bold"
          >
            <Send className="w-4 h-4 mr-2" />
            Publish Post
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─── Trending Sidebar ─────────────────────────────────────────────────────────

function TrendingSidebar({ posts }: { posts: Post[] }) {
  const sorted = [...posts].sort((a, b) => b.likes - a.likes).slice(0, 5)
  const topTags = Array.from(
    posts
      .flatMap((p) => p.tags)
      .reduce((acc, tag) => {
        acc.set(tag, (acc.get(tag) ?? 0) + 1)
        return acc
      }, new Map<string, number>()),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)

  const stats = {
    posts: posts.length,
    replies: posts.reduce((s, p) => s + p.replies.length, 0),
    likes: posts.reduce((s, p) => s + p.likes, 0),
  }

  return (
    <div className="space-y-4">
      {/* Community Stats */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Globe className="w-4 h-4 text-teal-400" /> Community Stats
        </h3>
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center">
            <div className="text-xl font-black text-teal-400">
              {stats.posts}
            </div>
            <div className="text-xs text-slate-500">Posts</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-black text-purple-400">
              {stats.replies}
            </div>
            <div className="text-xs text-slate-500">Replies</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-black text-amber-400">
              {stats.likes}
            </div>
            <div className="text-xs text-slate-500">Likes</div>
          </div>
        </div>
      </div>

      {/* Trending Posts */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Flame className="w-4 h-4 text-orange-400" /> Trending Now
        </h3>
        <div className="space-y-3">
          {sorted.map((post, i) => (
            <div key={post.id} className="flex items-start gap-2">
              <span
                className={`text-sm font-black flex-shrink-0 ${i === 0 ? 'text-amber-400' : i === 1 ? 'text-slate-300' : 'text-slate-500'}`}
              >
                #{i + 1}
              </span>
              <div>
                <p className="text-xs text-slate-300 leading-tight line-clamp-2">
                  {post.title}
                </p>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                  <span className="flex items-center gap-0.5">
                    <ThumbsUp className="w-3 h-3" /> {post.likes}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <MessageSquare className="w-3 h-3" /> {post.replies.length}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Tags */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Tag className="w-4 h-4 text-blue-400" /> Popular Tags
        </h3>
        <div className="flex flex-wrap gap-2">
          {topTags.map(([tag, count]) => (
            <span
              key={tag}
              className="text-xs bg-slate-800/80 text-slate-300 px-2 py-1 rounded-full border border-slate-700/50"
            >
              #{tag} <span className="text-slate-500">({count})</span>
            </span>
          ))}
        </div>
      </div>

      {/* Guidelines */}
      <div className="bg-amber-950/20 border border-amber-500/20 rounded-2xl p-4">
        <h3 className="text-sm font-bold text-amber-400 mb-2 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Community Rules
        </h3>
        <ul className="space-y-1 text-xs text-slate-400">
          <li>• No financial advice — educational only</li>
          <li>• Be respectful & constructive</li>
          <li>• No spam or self-promotion</li>
          <li>• Always include risk management</li>
          <li>• Share your reasoning, not just calls</li>
        </ul>
      </div>

      {/* Top Contributors */}
      <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" /> Top Contributors
        </h3>
        <div className="space-y-2">
          {[
            {
              name: 'RiskMaster',
              badge: '📚',
              posts: 47,
              color: 'from-amber-500 to-orange-500',
            },
            {
              name: 'CryptoHawk',
              badge: '🦅',
              posts: 31,
              color: 'from-teal-500 to-cyan-500',
            },
            {
              name: 'AlgoTrader_X',
              badge: '🤖',
              posts: 28,
              color: 'from-purple-500 to-pink-500',
            },
            {
              name: 'MacroMind',
              badge: '🌍',
              posts: 22,
              color: 'from-blue-500 to-indigo-500',
            },
          ].map((u) => (
            <div key={u.name} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full bg-gradient-to-br ${u.color} flex items-center justify-center text-xs font-bold text-white`}
              >
                {u.name[0]}
              </div>
              <div className="flex-1">
                <span className="text-xs text-white font-medium">{u.name}</span>
                <span className="text-xs text-slate-500 ml-1">{u.badge}</span>
              </div>
              <span className="text-xs text-slate-500">{u.posts} posts</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function CommunityForum({ userName }: { userName: string }) {
  const [posts, setPosts] = useState<Post[]>([])
  const [sortMode, setSortMode] = useState<SortMode>('hot')
  const [filterCategory, setFilterCategory] = useState<PostCategory | 'all'>(
    'all',
  )
  const [search, setSearch] = useState('')
  const [showNewPost, setShowNewPost] = useState(false)

  useEffect(() => {
    setPosts(loadPosts())
  }, [])

  const persist = useCallback((updated: Post[]) => {
    setPosts(updated)
    savePosts(updated)
  }, [])

  const sorted = [...posts]
    .filter((p) => {
      if (filterCategory !== 'all' && p.category !== filterCategory)
        return false
      if (search) {
        const q = search.toLowerCase()
        return (
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        )
      }
      return true
    })
    .sort((a, b) => {
      // pinned always first
      if (a.pinned && !b.pinned) return -1
      if (!a.pinned && b.pinned) return 1
      if (sortMode === 'hot') {
        const scoreA = a.likes * 2 + a.replies.length * 3 + a.views * 0.01
        const scoreB = b.likes * 2 + b.replies.length * 3 + b.views * 0.01
        return scoreB - scoreA
      }
      if (sortMode === 'new') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
      return b.likes - a.likes
    })

  const handleLike = (postId: string) => {
    persist(
      posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likes: p.likedByMe ? p.likes - 1 : p.likes + 1,
              dislikes: p.dislikedByMe ? p.dislikes - 1 : p.dislikes,
              likedByMe: !p.likedByMe,
              dislikedByMe: false,
            }
          : p,
      ),
    )
  }

  const handleDislike = (postId: string) => {
    persist(
      posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              dislikes: p.dislikedByMe ? p.dislikes - 1 : p.dislikes + 1,
              likes: p.likedByMe ? p.likes - 1 : p.likes,
              dislikedByMe: !p.dislikedByMe,
              likedByMe: false,
            }
          : p,
      ),
    )
  }

  const handleReplyLike = (postId: string, replyId: string) => {
    persist(
      posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: p.replies.map((r) =>
                r.id === replyId
                  ? {
                      ...r,
                      likes: r.likedByMe ? r.likes - 1 : r.likes + 1,
                      likedByMe: !r.likedByMe,
                    }
                  : r,
              ),
            }
          : p,
      ),
    )
  }

  const handleAddReply = (postId: string, text: string) => {
    const newReply: Reply = {
      id: `reply-${Date.now()}`,
      authorName: userName,
      authorInitial: userName[0]?.toUpperCase() ?? 'U',
      authorColor: randomColor(),
      content: text,
      likes: 0,
      likedByMe: false,
      createdAt: new Date().toISOString(),
    }
    persist(
      posts.map((p) =>
        p.id === postId ? { ...p, replies: [...p.replies, newReply] } : p,
      ),
    )
  }

  const handleNewPost = (data: {
    title: string
    content: string
    category: PostCategory
    tags: string[]
  }) => {
    const newPost: Post = {
      id: `post-${Date.now()}`,
      authorName: userName,
      authorInitial: userName[0]?.toUpperCase() ?? 'U',
      authorColor: randomColor(),
      title: data.title,
      content: data.content,
      category: data.category,
      tags: data.tags,
      likes: 0,
      dislikes: 0,
      likedByMe: false,
      dislikedByMe: false,
      views: 1,
      replies: [],
      createdAt: new Date().toISOString(),
    }
    const updated = [newPost, ...posts]
    persist(updated)
    toast.success('Post published to the community! 🎉')
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-teal-950/20 to-slate-900 border border-teal-900/30 p-5"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(20,184,166,0.07),transparent_60%)]" />
          <div className="relative flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-teal-400" />
                Community Forum
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                {posts.length} posts ·{' '}
                {posts.reduce((s, p) => s + p.replies.length, 0)} replies ·
                Share analysis, strategies & ideas
              </p>
            </div>
            <Button
              onClick={() => setShowNewPost(true)}
              className="bg-teal-500 hover:bg-teal-400 text-black font-bold"
            >
              <Plus className="w-4 h-4 mr-2" /> New Post
            </Button>
          </div>
        </motion.div>

        {/* Filters & Search */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts..."
              className="bg-slate-800/60 border-slate-700 text-white pl-9 text-sm"
            />
          </div>

          {/* Sort */}
          <div className="flex bg-slate-800/50 border border-slate-700/50 rounded-xl p-1 gap-1">
            {(
              [
                ['hot', Flame],
                ['new', Clock],
                ['top', Star],
              ] as const
            ).map(([mode, Icon]) => (
              <button
                key={mode}
                onClick={() => setSortMode(mode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  sortMode === mode
                    ? 'bg-teal-500 text-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              filterCategory === 'all'
                ? 'bg-slate-300 text-black border-slate-300'
                : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:border-slate-600'
            }`}
          >
            All Categories
          </button>
          {(Object.keys(CATEGORY_META) as PostCategory[]).map((cat) => {
            const meta = CATEGORY_META[cat]
            return (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  filterCategory === cat
                    ? `${meta.bg} ${meta.color}`
                    : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:border-slate-600'
                }`}
              >
                {meta.label}
              </button>
            )
          })}
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Posts feed */}
          <div className="lg:col-span-2 space-y-4">
            {sorted.length === 0 ? (
              <div className="text-center py-16 text-slate-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <div className="text-lg font-medium mb-2">No posts found</div>
                <div className="text-sm">
                  {search
                    ? 'Try a different search term'
                    : 'Be the first to post in this category!'}
                </div>
                <Button
                  onClick={() => setShowNewPost(true)}
                  className="mt-4 bg-teal-500/20 hover:bg-teal-500/30 text-teal-400 border border-teal-500/30"
                  variant="ghost"
                >
                  <Plus className="w-4 h-4 mr-2" /> Create First Post
                </Button>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                {sorted.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={handleLike}
                    onDislike={handleDislike}
                    onReplyLike={handleReplyLike}
                    onAddReply={handleAddReply}
                    userName={userName}
                  />
                ))}
              </AnimatePresence>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <TrendingSidebar posts={posts} />
          </div>
        </div>
      </div>

      {/* New Post Modal */}
      <AnimatePresence>
        {showNewPost && (
          <NewPostModal
            onClose={() => setShowNewPost(false)}
            onSubmit={handleNewPost}
          />
        )}
      </AnimatePresence>
    </>
  )
}
