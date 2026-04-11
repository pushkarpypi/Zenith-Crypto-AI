import { useState } from 'react'
import { motion } from 'motion/react'
import {
  Mail,
  MessageCircle,
  Clock,
  Send,
  Loader2,
  CheckCircle,
  HelpCircle,
  FileText,
  Briefcase,
  MapPin,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'

const contactMethods = [
  {
    icon: Mail,
    title: 'Email Support',
    description: 'Get help with your account or technical issues',
    contact: 'support@zenithcryptos.io',
    href: 'mailto:support@zenithcryptos.io',
    responseTime: 'Response within 24 hours',
    color: 'from-teal-500 to-cyan-500',
  },
  {
    icon: MessageCircle,
    title: 'Telegram Community',
    description:
      'Join our community for real-time discussions and live signals',
    contact: '@ZenithCryptos',
    href: 'https://t.me/ZenithCryptos',
    responseTime: 'Active 24/7',
    color: 'from-blue-500 to-indigo-500',
  },
]

const departments = [
  { value: 'support', label: 'General Support', icon: HelpCircle },
  { value: 'billing', label: 'Billing & Subscriptions', icon: FileText },
  { value: 'partnerships', label: 'Partnerships', icon: MessageCircle },
  { value: 'careers', label: 'Careers', icon: Briefcase },
  { value: 'press', label: 'Press & Media', icon: Mail },
]

const faqs = [
  {
    question: 'How do I receive trading signals?',
    answer:
      'Signals are delivered via your dashboard and Telegram. Enable Telegram notifications in your Profile settings to receive instant alerts.',
  },
  {
    question: 'What is your refund policy?',
    answer:
      'We offer a 7-day money-back guarantee for new subscribers. Contact support within 7 days of your first payment.',
  },
  {
    question: 'How accurate are your signals?',
    answer:
      'We target a 70\u201380% win rate, verified by public performance logs. All trades including losses are tracked and displayed.',
  },
  {
    question: 'Can I cancel my subscription anytime?',
    answer:
      'Yes, cancel anytime from your Profile settings. Access continues until the end of your billing period.',
  },
]

export function ContactUs() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    subject: '',
    message: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)

    // Compose mailto link as the actual send mechanism
    const dept =
      departments.find((d) => d.value === formData.department)?.label ??
      'General'
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\nDepartment: ${dept}\nSubject: ${formData.subject}\n\n${formData.message}`,
    )
    const mailtoHref = `mailto:support@zenithcryptos.io?subject=${encodeURIComponent(formData.subject || 'Zenith Cryptos Inquiry')}&body=${body}`

    // Open the user's mail client
    window.location.href = mailtoHref

    setIsSubmitting(false)
    setIsSubmitted(true)
    toast.success("Your mail client has opened. We'll get back to you soon!")

    setTimeout(() => {
      setIsSubmitted(false)
      setFormData({
        name: '',
        email: '',
        department: '',
        subject: '',
        message: '',
      })
    }, 4000)
  }

  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      {/* Header */}
      <div className="bg-gradient-to-b from-slate-800/40 to-transparent border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-2xl mx-auto"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-sm font-medium mb-6">
              Get in Touch
            </span>
            <h1
              className="text-4xl md:text-5xl font-bold text-white mb-4"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Contact Us
            </h1>
            <p className="text-lg text-slate-400">
              Have questions? We&apos;re here to help. Reach out to our team and
              we&apos;ll get back to you as soon as possible.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Contact Methods */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-2 gap-6 mb-16 max-w-2xl mx-auto">
          {contactMethods.map((method, index) => (
            <motion.a
              key={method.title}
              href={method.href}
              target={method.href.startsWith('http') ? '_blank' : undefined}
              rel={
                method.href.startsWith('http')
                  ? 'noopener noreferrer'
                  : undefined
              }
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-teal-500/30 transition-all group"
            >
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${method.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
              >
                <method.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-white mb-1">
                {method.title}
              </h3>
              <p className="text-sm text-slate-400 mb-3">
                {method.description}
              </p>
              <p className="text-teal-400 font-medium text-sm">
                {method.contact}
              </p>
              <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {method.responseTime}
              </p>
            </motion.a>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2
              className="text-2xl font-bold text-white mb-6"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Send us a Message
            </h2>

            {isSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 rounded-2xl bg-teal-500/10 border border-teal-500/30 text-center"
              >
                <CheckCircle className="w-16 h-16 text-teal-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">
                  Message Sent!
                </h3>
                <p className="text-slate-400">
                  Your mail client has opened with the message pre-filled.
                  We&apos;ll reply within 24 hours.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-slate-300">
                      Your Name <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="John Doe"
                      required
                      className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-teal-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-slate-300">
                      Email Address <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="john@example.com"
                      required
                      className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department" className="text-slate-300">
                    Department
                  </Label>
                  <Select
                    value={formData.department}
                    onValueChange={(value) =>
                      setFormData({ ...formData, department: value })
                    }
                  >
                    <SelectTrigger className="bg-slate-800/50 border-slate-700 text-white">
                      <SelectValue placeholder="Select a department" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {departments.map((dept) => (
                        <SelectItem key={dept.value} value={dept.value}>
                          <div className="flex items-center gap-2">
                            <dept.icon className="w-4 h-4 text-slate-400" />
                            {dept.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-slate-300">
                    Subject
                  </Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    placeholder="How can we help?"
                    className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-teal-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-slate-300">
                    Message <span className="text-red-400">*</span>
                  </Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="Tell us more about your inquiry..."
                    required
                    rows={5}
                    className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none focus:border-teal-500"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-6 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-black font-semibold rounded-xl"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />{' '}
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" /> Send Message
                    </>
                  )}
                </Button>
              </form>
            )}
          </motion.div>

          {/* FAQ & Office Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-8"
          >
            {/* Office */}
            <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700/50">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="w-5 h-5 text-teal-400" />
                <h3 className="text-lg font-bold text-white">
                  Our Headquarters
                </h3>
              </div>
              <div className="text-slate-300">
                <p className="font-medium">Zenith Cryptos AG</p>
                <p className="text-slate-400 mt-1">
                  Bahnhofstrasse 42
                  <br />
                  8001 Zurich
                  <br />
                  Switzerland
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-700">
                <p className="text-sm text-slate-400">
                  <strong className="text-slate-300">Business Hours:</strong>
                  <br />
                  Monday – Friday: 9:00 AM – 6:00 PM CET
                  <br />
                  Saturday – Sunday: Closed
                </p>
              </div>
            </div>

            {/* Quick FAQs */}
            <div>
              <h3
                className="text-xl font-bold text-white mb-4"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Quick Answers
              </h3>
              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50"
                  >
                    <h4 className="font-medium text-white mb-2 text-sm">
                      {faq.question}
                    </h4>
                    <p className="text-sm text-slate-400">{faq.answer}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
