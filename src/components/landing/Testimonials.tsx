import { motion } from 'motion/react'
import { Star, Quote } from 'lucide-react'

const testimonials = [
  {
    name: 'Marcus Chen',
    role: 'Day Trader',
    location: 'Singapore',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    content:
      "Finally, a signals service that shows their losses too. The transparency is refreshing. I've been trading for 5 years and this is the first platform I actually trust.",
    rating: 5,
    highlight: 'transparency',
  },
  {
    name: 'Sarah Mitchell',
    role: 'Part-time Trader',
    location: 'London, UK',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    content:
      'The education academy alone is worth the subscription. I went from complete beginner to confidently executing trades in 3 months. The signal post-mortems are gold.',
    rating: 5,
    highlight: 'education',
  },
  {
    name: 'David Okonkwo',
    role: 'Crypto Investor',
    location: 'Lagos, Nigeria',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
    content:
      'Multi-asset coverage is a game changer. When crypto is slow, I trade forex. When forex is choppy, I look at gold. Diversification made simple.',
    rating: 5,
    highlight: 'multi-asset',
  },
  {
    name: 'Elena Volkov',
    role: 'Portfolio Manager',
    location: 'Zurich, Switzerland',
    avatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    content:
      'The risk management on every signal is exceptional. Clear stop-losses, position sizing guidance, and realistic expectations. This is how professional trading should be taught.',
    rating: 5,
    highlight: 'risk management',
  },
  {
    name: 'James Park',
    role: 'Software Engineer',
    location: 'Seoul, Korea',
    avatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    content:
      "The Cornix integration saves me hours. Signals execute automatically while I'm at work. The detailed rationale helps me understand why each trade makes sense.",
    rating: 5,
    highlight: 'automation',
  },
  {
    name: 'Aisha Rahman',
    role: 'Finance Student',
    location: 'Dubai, UAE',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
    content:
      'Started with the free tier while learning. The community is incredibly supportive — no toxic moon boys, just serious traders helping each other improve.',
    rating: 5,
    highlight: 'community',
  },
]

function TestimonialCard({
  testimonial,
  index,
}: {
  testimonial: (typeof testimonials)[0]
  index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="p-6 rounded-2xl bg-slate-800/30 border border-slate-700/50 hover:border-slate-600/50 transition-all duration-300"
    >
      {/* Quote icon */}
      <Quote className="w-8 h-8 text-teal-500/30 mb-4" />

      {/* Content */}
      <p className="text-slate-300 leading-relaxed mb-6">
        "{testimonial.content}"
      </p>

      {/* Rating */}
      <div className="flex gap-1 mb-4">
        {[...Array(testimonial.rating)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
        ))}
      </div>

      {/* Author */}
      <div className="flex items-center gap-3">
        <img
          src={testimonial.avatar}
          alt={testimonial.name}
          className="w-12 h-12 rounded-full object-cover border-2 border-slate-700"
        />
        <div>
          <p className="font-semibold text-white">{testimonial.name}</p>
          <p className="text-sm text-slate-400">
            {testimonial.role} • {testimonial.location}
          </p>
        </div>
      </div>
    </motion.div>
  )
}

export function Testimonials() {
  return (
    <section className="py-24 bg-[#0D1321]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm font-medium mb-4">
            Community Voices
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold text-white mb-4"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Trusted by 15,000+ Traders
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Real feedback from real traders. No paid reviews, no fake
            testimonials.
          </p>
        </motion.div>

        {/* Testimonials grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={testimonial.name}
              testimonial={testimonial}
              index={index}
            />
          ))}
        </div>

        {/* Trust indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 flex flex-wrap items-center justify-center gap-8 text-slate-500"
        >
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {testimonials.slice(0, 4).map((t, i) => (
                <img
                  key={i}
                  src={t.avatar}
                  alt=""
                  className="w-8 h-8 rounded-full border-2 border-[#0D1321]"
                />
              ))}
            </div>
            <span className="text-sm">15,000+ active members</span>
          </div>
          <div className="w-px h-6 bg-slate-700" />
          <div className="flex items-center gap-2">
            <div className="flex gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <span className="text-sm">4.9/5 average rating</span>
          </div>
          <div className="w-px h-6 bg-slate-700" />
          <span className="text-sm">Verified on Trustpilot</span>
        </motion.div>
      </div>
    </section>
  )
}
