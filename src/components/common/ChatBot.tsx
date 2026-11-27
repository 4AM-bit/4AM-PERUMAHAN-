import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Send,
  Bot,
  Phone,
  Home,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { DEVELOPER_CONTACT, DEMO_PROJECTS, DEMO_HOUSE_TYPES } from '@/services/demoData';
import { formatRupiah } from '@/utils/format';
import { cn } from '@/utils/cn';

interface Message {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  suggestions?: string[];
  actionLink?: {
    label: string;
    href: string;
  };
}

const INITIAL_SUGGESTIONS = [
  'Tipe rumah yang tersedia apa saja?',
  'Berapa harga termurah dan cicilannya?',
  'Bagaimana cara booking unit?',
  'Ada promo apa bulan ini?',
  'Hubungi WhatsApp Sales',
];

export function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'msg-welcome-1',
      sender: 'bot',
      text: 'Halo! Selamat datang di 4 AM PERUMAHAN 🏡. Saya asisten virtual resmi Anda. Ada yang bisa saya bantu hari ini seputar tipe rumah, harga, lokasi, atau cara reservasi unit?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: INITIAL_SUGGESTIONS,
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [messages, isOpen, isTyping]);

  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const botResponse = generateBotResponse(query.toLowerCase());
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 600);
  };

  const generateBotResponse = (q: string): Message => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Tipe rumah & katalog
    if (q.includes('tipe') || q.includes('katalog') || q.includes('rumah') || q.includes('spesifikasi')) {
      const typesList = DEMO_HOUSE_TYPES.slice(0, 3)
        .map((t) => `• ${t.name} (LB ${t.buildingArea}m² / LT ${t.landArea}m²) - Mulai ${formatRupiah(t.price)}`)
        .join('\n');

      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Kami memiliki beberapa pilihan tipe hunian modern bernuansa tropis:\n\n${typesList}\n\nSemua unit sudah dilengkapi sertifikat SHM, instalasi solar ready, dan smart home system. Mau lihat detail lengkapnya di Katalog?`,
        timestamp: time,
        actionLink: {
          label: 'Buka Katalog Rumah',
          href: '/katalog',
        },
        suggestions: ['Berapa simulasi KPR-nya?', 'Bagaimana cara booking?', 'Lokasi perumahan di mana?'],
      };
    }

    // 2. Harga, promo, diskon, cicilan
    if (q.includes('harga') || q.includes('cicilan') || q.includes('kpr') || q.includes('murah') || q.includes('biaya')) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Harga hunian di 4 AM PERUMAHAN mulai dari Rp 850 Juta-an dengan estimasi cicilan KPR mulai Rp 5 Juta-an/bulan!\n\n✨ Keuntungan Pembelian:\n• DP 0% / Subsidi DP\n• Free BPHTB & Biaya Notaris\n• Booking Fee hanya Rp 10.000.000 (mengurangi harga)\n• Free Canopy & Smart Door Lock`,
        timestamp: time,
        actionLink: {
          label: 'Lihat Daftar Unit & Harga',
          href: '/katalog',
        },
        suggestions: ['Bagaimana cara booking?', 'Hubungi WhatsApp Sales', 'Tipe rumah apa saja?'],
      };
    }

    // 3. Cara booking & reservasi
    if (q.includes('booking') || q.includes('pesan') || q.includes('reservasi') || q.includes('cara')) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Proses reservasi di 4 AM PERUMAHAN sangat mudah & 100% transparan dengan perlindungan anti-double booking:\n\n1. Pilih unit kavling yang tersedia di Katalog Rumah.\n2. Klik tombol "Reservasi Unit Sekarang".\n3. Lakukan pembayaran Booking Fee Rp 10 Juta ke rekening resmi developer.\n4. Upload bukti transfer & konfirmasi instan dari tim kami.`,
        timestamp: time,
        actionLink: {
          label: 'Pilih & Booking Unit Sekarang',
          href: '/katalog',
        },
        suggestions: ['Nomor rekening transfer apa?', 'Bisa survey lokasi?', 'Hubungi WhatsApp Sales'],
      };
    }

    // 4. Lokasi & proyek
    if (q.includes('lokasi') || q.includes('alamat') || q.includes('proyek') || q.includes('di mana') || q.includes('dimana')) {
      const projNames = DEMO_PROJECTS.map((p) => `• ${p.name} (${p.location})`).join('\n');
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Saat ini kami menghadirkan proyek unggulan di lokasi strategis:\n\n${projNames}\n\nSemua kawasan hanya 5-10 menit dari gerbang tol utama, stasiun KRL, dan pusat perbelanjaan. Kantor Pemasaran kami berada di BSD City.`,
        timestamp: time,
        actionLink: {
          label: 'Lihat Semua Proyek',
          href: '/proyek',
        },
        suggestions: ['Jadwalkan survey lokasi', 'Tipe rumah yang tersedia apa saja?', 'Hubungi WhatsApp Sales'],
      };
    }

    // 5. WhatsApp & kontak sales
    if (q.includes('wa') || q.includes('whatsapp') || q.includes('sales') || q.includes('kontak') || q.includes('survey') || q.includes('telepon')) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Tim Konsultan Properti 4 AM PERUMAHAN siap melayani konsultasi KPR, brosur PDF, dan janji temu survey lokasi:\n\n📱 WhatsApp: +62 812-3456-7890\n🏢 Kantor: ${DEVELOPER_CONTACT.address}\n⏰ Jam Buka: Setiap Hari (09.00 - 17.00 WIB)`,
        timestamp: time,
        actionLink: {
          label: 'Chat WhatsApp Sekarang',
          href: `https://wa.me/${DEVELOPER_CONTACT.whatsappNumber}?text=Halo%204AM%20PERUMAHAN,%20saya%20tertarik%20dengan%20properti%20ini.`,
        },
        suggestions: ['Tipe rumah apa saja?', 'Berapa cicilan termurahnya?', 'Cara booking unit?'],
      };
    }

    // 6. Fasilitas
    if (q.includes('fasilitas') || q.includes('kolam') || q.includes('taman') || q.includes('keamanan') || q.includes('security')) {
      return {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Setiap kawasan 4 AM PERUMAHAN dilengkapi fasilitas premium:\n\n🛡️ One Gate System & CCTV 24 Jam\n🏊 Clubhouse & Swimming Pool\n🌳 Taman Tropis & Jogging Track\n⚡ Underground Electricity & Fiber Optic Ready\n🕌 Sarana Ibadah & Playground Anak`,
        timestamp: time,
        actionLink: {
          label: 'Lihat Fasilitas Kawasan',
          href: '/#fasilitas',
        },
        suggestions: ['Tipe rumah yang tersedia apa saja?', 'Berapa harga termurah?', 'Hubungi WhatsApp Sales'],
      };
    }

    // Default Fallback
    return {
      id: `bot-${Date.now()}`,
      sender: 'bot',
      text: `Terima kasih atas pertanyaannya! Untuk info lebih spesifik seputar ketersediaan kavling, simulasi pembiayaan bank, atau janji temu survey, Anda bisa langsung menghubungi Tim Sales kami melalui WhatsApp resmi.`,
      timestamp: time,
      actionLink: {
        label: 'Hubungi WhatsApp Marketing',
        href: `https://wa.me/${DEVELOPER_CONTACT.whatsappNumber}?text=Halo%204AM%20PERUMAHAN,%20saya%20mau%20tanya%20seputar%20${encodeURIComponent(q)}`,
      },
      suggestions: ['Tipe rumah yang tersedia apa saja?', 'Berapa harga termurah?', 'Bagaimana cara booking?'],
    };
  };

  return (
    <aside aria-label="Asisten Chatbot 4 AM PERUMAHAN" className="fixed bottom-5 right-5 z-50 select-none">
      {/* Tombol Melayang (Floating Trigger Button) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-3 rounded-full bg-forest px-4 py-3 text-white shadow-xl transition-all duration-300 hover:scale-105 hover:bg-forest-dark focus:outline-none focus:ring-4 focus:ring-gold/30 cursor-pointer"
          aria-label="Buka Chatbot 4 AM PERUMAHAN"
        >
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-dark ring-2 ring-gold/40">
            <Bot className="h-5 w-5 text-gold transition-transform group-hover:rotate-12" />
            <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75"></span>
              <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-gold border-2 border-forest"></span>
            </span>
          </span>

          <span className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-bold tracking-wide text-white">4 AM Assistant</span>
            <span className="text-[10px] text-white/80">Konsultasi Rumah 24/7</span>
          </span>
        </button>
      )}

      {/* Jendela Chat (Chat Window) */}
      {isOpen && (
        <div
          className={cn(
            'flex flex-col overflow-hidden rounded-2xl border border-forest/15 bg-surface shadow-2xl transition-all duration-300',
            isExpanded
              ? 'h-[85vh] w-[95vw] sm:w-[480px]'
              : 'h-[520px] w-[92vw] sm:w-[380px]',
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-forest/10 bg-forest px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest-dark ring-1 ring-gold/30">
                <Bot className="h-5 w-5 text-gold" />
              </span>
              <div>
                <h3 className="text-sm font-bold tracking-wide text-white">
                  4 AM Virtual Assistant
                </h3>
                <p className="flex items-center gap-1.5 text-[11px] text-gold/90">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Online • Siap Membantu
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="hidden sm:inline-flex h-7 w-7 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                aria-label={isExpanded ? 'Perkecil jendela' : 'Perbesar jendela'}
              >
                {isExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                aria-label="Tutup chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Kotak Pesan (Message Body) */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F5]">
            <div className="text-center my-2">
              <span className="inline-block rounded-full bg-forest/8 px-3 py-1 text-[10px] font-medium text-forest">
                Hari ini • Didukung oleh 4 AM PERUMAHAN
              </span>
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn('flex gap-2.5 max-w-[88%]', msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto')}
              >
                {msg.sender === 'bot' ? (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest text-gold shadow-xs">
                    <Bot className="h-4 w-4" />
                  </div>
                ) : (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-forest shadow-xs font-bold text-xs">
                    U
                  </div>
                )}

                <div className="space-y-2">
                  <div
                    className={cn(
                      'rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-xs whitespace-pre-line',
                      msg.sender === 'user'
                        ? 'bg-forest text-white rounded-br-xs'
                        : 'bg-white text-charcoal border border-forest/10 rounded-bl-xs',
                    )}
                  >
                    {msg.text}

                    {msg.actionLink && (
                      <div className="mt-2.5 pt-2 border-t border-forest/10">
                        {msg.actionLink.href.startsWith('http') ? (
                          <a
                            href={msg.actionLink.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-bold text-forest hover:text-forest-dark hover:underline"
                          >
                            <Phone className="h-3.5 w-3.5 text-emerald-600" />
                            {msg.actionLink.label}
                          </a>
                        ) : (
                          <Link
                            to={msg.actionLink.href}
                            onClick={() => setIsOpen(false)}
                            className="inline-flex items-center gap-1.5 font-bold text-forest hover:text-forest-dark hover:underline"
                          >
                            <Home className="h-3.5 w-3.5 text-forest" />
                            {msg.actionLink.label}
                          </Link>
                        )}
                      </div>
                    )}
                  </div>

                  <span className="block text-[9px] text-muted px-1 text-right">
                    {msg.timestamp}
                  </span>

                  {/* Suggestion Chips */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.suggestions.map((sug, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSendMessage(sug)}
                          className="rounded-full border border-forest/20 bg-white px-2.5 py-1 text-[11px] font-medium text-forest hover:bg-forest/5 hover:border-forest/40 transition-colors shadow-2xs text-left cursor-pointer"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-forest/70 text-xs py-1">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest/10">
                  <Bot className="h-3.5 w-3.5 text-forest animate-spin" />
                </span>
                <span className="animate-pulse">Sedang mengetik balasan...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Form Input Pesan */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="border-t border-forest/10 bg-white p-3"
          >
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Tanyakan tipe rumah, cicilan, lokasi..."
                className="w-full rounded-xl border border-forest/15 bg-[#FAF9F5] py-2.5 pl-3.5 pr-12 text-xs text-charcoal placeholder:text-muted focus:border-forest focus:bg-white focus:outline-none focus:ring-1 focus:ring-forest"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-gold transition-colors hover:bg-forest-dark disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                aria-label="Kirim pesan"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted px-1">
              <span>Konsultasi resmi 4 AM PERUMAHAN</span>
              <a
                href={`https://wa.me/${DEVELOPER_CONTACT.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-forest hover:underline"
              >
                Live WhatsApp
              </a>
            </div>
          </form>
        </div>
      )}
    </aside>
  );
}
