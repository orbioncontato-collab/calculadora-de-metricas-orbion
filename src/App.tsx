import { useState, useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import {
  DollarSign, ShoppingCart, Target, TrendingUp,
  Phone, Users, Info, AlertTriangle, CheckCircle2,
  ChevronDown, ChevronUp,
} from 'lucide-react'

// ─── Paleta Orbion ────────────────────────────────────────────────────────────
const C = {
  noturno:     '#0A1123',
  estrategico: '#295D86',
  orbital:     '#74FAA5',
  profundo:    '#265C58',
  muted:       '#64748b',
  faint:       '#334155',
}

// ─── Constantes ───────────────────────────────────────────────────────────────
const SDR_CAPACITY    = 100
const CLOSER_CAPACITY = 50

// ─── Utilitários ─────────────────────────────────────────────────────────────
const fmtBRL = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 }).format(v)

const fmtBRLk = (v: number) => {
  if (v >= 1_000_000) return `R$ ${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000)     return `R$ ${(v / 1_000).toFixed(0)}k`
  return `R$ ${v.toFixed(0)}`
}

const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`

// ─── Logo ─────────────────────────────────────────────────────────────────────
function OrbionIcon({ size = 44 }: { size?: number }) {
  return (
    <img
      src="/logo.png"
      alt="Orbion"
      width={size}
      height={size}
      style={{ objectFit: 'contain' }}
    />
  )
}

// ─── Tooltip do campo ─────────────────────────────────────────────────────────
function FieldTooltip({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        style={{ color: C.faint }}
        className="transition-colors hover:text-orbion-orbital flex items-center"
      >
        <Info size={12} />
      </button>
      {open && (
        <div
          className="tooltip-content absolute left-5 top-0 z-50 text-xs rounded-xl p-3 w-52 shadow-2xl leading-relaxed pointer-events-none"
          style={{
            background: '#0d1a2e',
            border: `1px solid rgba(116,250,165,0.2)`,
            color: '#94a3b8',
          }}
        >
          {text}
        </div>
      )}
    </div>
  )
}

// ─── Campo de Input ───────────────────────────────────────────────────────────
interface InputFieldProps {
  label: string
  value: number
  onChange: (v: number) => void
  prefix?: string
  suffix?: string
  min?: number
  max?: number
  step?: number
  tooltip?: string
}

function InputField({ label, value, onChange, prefix, suffix, min = 0, max, step = 1, tooltip }: InputFieldProps) {
  return (
    <div className="mb-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        <span
          className="text-[10px] font-semibold uppercase tracking-widest"
          style={{ color: C.muted, letterSpacing: '0.1em' }}
        >
          {label}
        </span>
        {tooltip && <FieldTooltip text={tooltip} />}
      </div>

      <div
        className="input-wrap flex items-center rounded-xl overflow-hidden transition-all duration-200"
        style={{
          background: 'rgba(6,12,26,0.7)',
          border: '1px solid rgba(71,85,105,0.4)',
        }}
      >
        {prefix && (
          <span
            className="px-3 py-2.5 text-sm font-medium shrink-0 border-r"
            style={{ color: C.faint, borderColor: 'rgba(71,85,105,0.3)', background: 'rgba(255,255,255,0.018)', fontFamily: 'JetBrains Mono, monospace' }}
          >
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={e => {
            const n = parseFloat(e.target.value)
            if (!isNaN(n)) onChange(Math.max(min ?? 0, n))
          }}
          className="flex-1 bg-transparent px-3 py-2.5 text-sm text-white outline-none"
          style={{ fontFamily: 'JetBrains Mono, monospace', minWidth: 0 }}
        />
        {suffix && (
          <span
            className="px-3 py-2.5 text-sm font-medium shrink-0 border-l"
            style={{ color: C.faint, borderColor: 'rgba(71,85,105,0.3)', background: 'rgba(255,255,255,0.018)', fontFamily: 'JetBrains Mono, monospace' }}
          >
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Card de Resultado: DESTAQUE ──────────────────────────────────────────────
function FeaturedCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div
      className="card-featured rounded-2xl p-5 flex flex-col justify-between gap-3 anim-card-1"
      style={{
        background: `linear-gradient(135deg, ${C.orbital} 0%, #3dd68c 45%, ${C.profundo} 100%)`,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className="text-[10px] font-bold uppercase tracking-[0.12em]"
          style={{ color: '#0d3320' }}
        >
          {title}
        </span>
        <div
          className="rounded-xl p-2 shrink-0"
          style={{ background: 'rgba(10,17,35,0.18)', color: C.noturno }}
        >
          {icon}
        </div>
      </div>
      <span
        className="font-mono text-3xl font-bold leading-none"
        style={{ color: C.noturno }}
      >
        {value}
      </span>
    </div>
  )
}

// ─── Card de Resultado: NORMAL ────────────────────────────────────────────────
function MetricCard({
  title, value, subtitle, icon, animClass,
}: {
  title: string; value: string; subtitle?: string; icon: React.ReactNode; animClass: string
}) {
  return (
    <div className={`card-base rounded-2xl p-5 flex flex-col justify-between gap-2 cursor-default ${animClass}`}>
      <div className="flex items-start justify-between gap-2">
        <span
          className="text-[10px] font-semibold uppercase tracking-[0.11em] leading-tight"
          style={{ color: C.faint }}
        >
          {title}
        </span>
        <div
          className="rounded-xl p-2 shrink-0"
          style={{ background: 'rgba(116,250,165,0.08)', color: C.orbital }}
        >
          {icon}
        </div>
      </div>
      <div>
        <span
          className="font-mono text-2xl font-bold text-white block leading-tight"
        >
          {value}
        </span>
        {subtitle && (
          <span className="text-xs mt-1 block" style={{ color: C.faint }}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Card de Insight ──────────────────────────────────────────────────────────
function InsightCard({ type, title, description }: { type: 'warning' | 'success'; title: string; description: string }) {
  const isWarn = type === 'warning'
  return (
    <div
      className="rounded-2xl p-4 flex gap-3.5"
      style={{
        background: isWarn ? 'rgba(251,146,60,0.065)' : 'rgba(116,250,165,0.065)',
        border:     `1px solid ${isWarn ? 'rgba(251,146,60,0.25)' : 'rgba(116,250,165,0.22)'}`,
      }}
    >
      <div className="mt-0.5 shrink-0">
        {isWarn
          ? <AlertTriangle size={15} color="#fb923c" />
          : <CheckCircle2  size={15} color={C.orbital} />
        }
      </div>
      <div>
        <p
          className="text-sm font-semibold mb-0.5"
          style={{ color: isWarn ? '#fb923c' : C.orbital }}
        >
          {title}
        </p>
        <p className="text-xs leading-relaxed" style={{ color: '#94a3b8' }}>
          {description}
        </p>
      </div>
    </div>
  )
}

// ─── Tooltip do gráfico ───────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="rounded-xl px-4 py-3 shadow-2xl"
      style={{ background: '#0d1a2e', border: `1px solid rgba(116,250,165,0.25)` }}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: C.muted }}>{label}</p>
      <p className="font-mono font-bold text-base" style={{ color: C.orbital }}>{fmtBRL(payload[0].value)}</p>
    </div>
  )
}

// ─── Título de Seção ──────────────────────────────────────────────────────────
function SectionTitle({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <h2
      className={`section-title flex items-center text-base font-bold text-white ${className}`}
    >
      {children}
    </h2>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {

  // ── Estado: inputs básicos ──
  const [investimento,       setInvestimento]       = useState(10000)
  const [precoLead,          setPrecoLead]          = useState(50)
  const [taxaAgendamento,    setTaxaAgendamento]    = useState(30)
  const [taxaComparecimento, setTaxaComparecimento] = useState(70)
  const [taxaConversao,      setTaxaConversao]      = useState(25)
  const [ticketMedio,        setTicketMedio]        = useState(2000)

  // ── Estado: modo avançado ──
  const [showAdvanced,    setShowAdvanced]    = useState(false)
  const [taxaCrescimento, setTaxaCrescimento] = useState(8)
  const [custoFixo,       setCustoFixo]       = useState(0)
  const [ltvMeses,        setLtvMeses]        = useState(3)

  // ── Estado: projeção ──
  const [periodo, setPeriodo] = useState<6 | 12 | 24>(12)

  // ── Cálculos do funil ──
  const m = useMemo(() => {
    const leads        = precoLead > 0 ? investimento / precoLead : 0
    const agendamentos = leads        * (taxaAgendamento    / 100)
    const calls        = agendamentos * (taxaComparecimento / 100)
    const vendas       = calls        * (taxaConversao      / 100)
    const faturamento  = vendas       * ticketMedio
    const custoTotal   = investimento + custoFixo
    const cac          = vendas > 0      ? custoTotal  / vendas : 0
    const roas         = investimento > 0 ? faturamento / investimento : 0
    const custoPorCall = calls > 0       ? custoTotal  / calls : 0
    const sdrs         = leads > 0 ? Math.max(1, Math.ceil(leads / SDR_CAPACITY))    : 0
    const closers      = calls > 0 ? Math.max(1, Math.ceil(calls / CLOSER_CAPACITY)) : 0
    const ltvCac       = cac > 0 ? (ticketMedio * ltvMeses) / cac : 0
    const cacPct       = ticketMedio > 0 ? (cac / ticketMedio) * 100 : 0

    return { leads, agendamentos, calls, vendas, faturamento, cac, roas, custoPorCall, sdrs, closers, ltvCac, cacPct }
  }, [investimento, precoLead, taxaAgendamento, taxaComparecimento, taxaConversao, ticketMedio, custoFixo, ltvMeses])

  // ── Projeção ──
  const projecao = useMemo(() =>
    Array.from({ length: periodo }, (_, i) => ({
      mes: `Mês ${i + 1}`,
      faturamento: Math.round(m.faturamento * Math.pow(1 + taxaCrescimento / 100, i)),
    })),
    [m.faturamento, taxaCrescimento, periodo]
  )

  // ── Insights dinâmicos ──
  type InsightType = { type: 'warning' | 'success'; title: string; description: string }
  const insights = useMemo<InsightType[]>(() => {
    const list: InsightType[] = []

    list.push(m.cacPct > 30
      ? { type: 'warning', title: 'CAC elevado',
          description: `Seu CAC representa ${m.cacPct.toFixed(1)}% do ticket médio — acima do limite saudável de 30%. Reduza o custo de aquisição ou aumente o ticket.` }
      : { type: 'success', title: 'CAC saudável',
          description: `Seu CAC representa ${m.cacPct.toFixed(1)}% do ticket médio, dentro do limite de 30%. Boa eficiência de aquisição!` }
    )

    list.push(m.ltvCac >= 3
      ? { type: 'success', title: 'Ótima relação LTV/CAC',
          description: `Sua relação LTV/CAC está em ${m.ltvCac.toFixed(1)}x — modelo de negócio sustentável e escalável. O mínimo recomendado é 3x.` }
      : { type: 'warning', title: 'LTV/CAC precisa melhorar',
          description: `Sua relação LTV/CAC está em ${m.ltvCac.toFixed(1)}x. O ideal é acima de 3x. Reduza o CAC ou aumente a retenção dos clientes.` }
    )

    if (m.roas > 0 && m.roas < 2)
      list.push({ type: 'warning', title: 'ROAS abaixo do recomendado',
        description: `ROAS de ${m.roas.toFixed(2)}x está abaixo de 2x. Otimize campanhas ou reduza o custo por lead.` })
    else if (m.roas >= 4)
      list.push({ type: 'success', title: 'ROAS excelente',
        description: `ROAS de ${m.roas.toFixed(2)}x — excelente retorno em mídia! Continue escalando esse investimento.` })

    if (taxaComparecimento < 50)
      list.push({ type: 'warning', title: 'Taxa de comparecimento baixa',
        description: `Apenas ${taxaComparecimento}% dos agendados comparecem. Implemente lembretes automáticos e confirmações de presença.` })

    return list
  }, [m, taxaComparecimento])

  // ── Funil de etapas ──
  const funnelSteps = [
    { label: 'Leads',         value: Math.round(m.leads),        pct: null,                 ref: Math.round(m.leads) },
    { label: 'Agendamentos',  value: Math.round(m.agendamentos), pct: taxaAgendamento,       ref: Math.round(m.leads) },
    { label: 'Calls',         value: Math.round(m.calls),        pct: taxaComparecimento,    ref: Math.round(m.leads) },
    { label: 'Vendas',        value: Math.round(m.vendas),       pct: taxaConversao,         ref: Math.round(m.leads) },
  ]

  return (
    <div className="min-h-screen">

      {/* ══ HEADER ════════════════════════════════════════════════════════════ */}
      <header
        className="anim-header pt-10 pb-8 px-4 text-center relative overflow-hidden"
        style={{
          background: `linear-gradient(180deg, rgba(10,17,35,0.95) 0%, rgba(6,12,26,0.6) 100%)`,
          borderBottom: `1px solid rgba(116,250,165,0.1)`,
        }}
      >
        {/* Glow decorativo no fundo do header */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 80% at 50% 0%, rgba(116,250,165,0.07) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 max-w-5xl mx-auto">
          {/* Logo + Título */}
          <div className="flex items-center justify-center gap-4 mb-3">
            <OrbionIcon size={52} />
            <div className="text-left">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] mb-0.5" style={{ color: C.orbital }}>
                Orbion Analytics
              </p>
              <h1
                className="text-2xl md:text-[2rem] font-extrabold leading-tight text-white"
                style={{ letterSpacing: '-0.02em' }}
              >
                Calculadora de Métricas
              </h1>
            </div>
          </div>

          <p className="text-sm max-w-xs mx-auto leading-relaxed" style={{ color: C.muted }}>
            Projete o desempenho do seu funil de vendas com precisão profissional
          </p>

          {/* KPIs rápidos no topo — visão geral imediata */}
          <div
            className="mt-6 inline-flex items-center gap-6 rounded-2xl px-6 py-3"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            {[
              { label: 'Faturamento', value: fmtBRL(m.faturamento) },
              { label: 'ROAS',        value: `${m.roas.toFixed(2)}x` },
              { label: 'CAC',         value: fmtBRL(m.cac) },
            ].map((kpi, i) => (
              <div key={i} className={i > 0 ? 'pl-6 border-l' : ''} style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: C.muted }}>{kpi.label}</p>
                <p className="font-mono font-bold text-sm text-white mt-0.5">{kpi.value}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ══ CONTEÚDO PRINCIPAL ════════════════════════════════════════════════ */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── Coluna Esquerda ────────────────────────────────────────────── */}
          <div className="w-full lg:w-[268px] shrink-0 flex flex-col gap-4">

            {/* Painel de inputs */}
            <div className="card-base rounded-2xl p-5 anim-panel">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.15em] mb-4"
                style={{ color: C.orbital }}
              >
                Dados de Entrada
              </p>

              <InputField label="Investimento Mensal" value={investimento} onChange={setInvestimento}
                prefix="R$" step={500} tooltip="Total investido em tráfego pago por mês." />
              <InputField label="Preço por Lead" value={precoLead} onChange={setPrecoLead}
                prefix="R$" step={5} tooltip="Custo médio para gerar um lead qualificado." />
              <InputField label="Taxa de Agendamento" value={taxaAgendamento} onChange={setTaxaAgendamento}
                suffix="%" min={0} max={100} tooltip="% dos leads que agendam uma call de vendas." />
              <InputField label="Taxa de Comparecimento" value={taxaComparecimento} onChange={setTaxaComparecimento}
                suffix="%" min={0} max={100} tooltip="% dos agendamentos que realmente comparecem." />
              <InputField label="Taxa de Conversão" value={taxaConversao} onChange={setTaxaConversao}
                suffix="%" min={0} max={100} tooltip="% das calls realizadas que viram venda." />
              <InputField label="Ticket Médio" value={ticketMedio} onChange={setTicketMedio}
                prefix="R$" step={100} tooltip="Valor médio de cada venda realizada." />

              {/* Modo avançado */}
              {showAdvanced && (
                <div
                  className="mt-3 pt-3 border-t flex flex-col gap-0"
                  style={{ borderColor: 'rgba(116,250,165,0.1)' }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-3" style={{ color: C.orbital }}>
                    Avançado
                  </p>
                  <InputField label="Crescimento Mensal" value={taxaCrescimento} onChange={setTaxaCrescimento}
                    suffix="%" min={0} max={100} step={0.5} tooltip="Taxa de crescimento composto na projeção." />
                  <InputField label="Custo Fixo da Equipe" value={custoFixo} onChange={setCustoFixo}
                    prefix="R$" step={500} tooltip="Salários e encargos mensais da equipe." />
                  <InputField label="Meses de LTV" value={ltvMeses} onChange={setLtvMeses}
                    suffix="meses" min={1} max={60} tooltip="Tempo médio de permanência de um cliente." />
                </div>
              )}

              <button
                onClick={() => setShowAdvanced(p => !p)}
                className="w-full mt-3 py-2.5 text-[11px] font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all duration-200"
                style={{
                  background: 'rgba(116,250,165,0.06)',
                  border: `1px solid rgba(116,250,165,0.18)`,
                  color: C.orbital,
                }}
              >
                {showAdvanced
                  ? <><ChevronUp size={13} /> Ocultar modo avançado</>
                  : <><ChevronDown size={13} /> Modo avançado</>
                }
              </button>
            </div>

            {/* Mini funil */}
            <div className="card-base rounded-2xl p-5 anim-funnel">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-4" style={{ color: C.orbital }}>
                Funil de Conversão
              </p>

              <div className="flex flex-col gap-3.5">
                {funnelSteps.map((step, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="text-xs font-medium" style={{ color: '#94a3b8' }}>{step.label}</span>
                      <div className="flex items-center gap-2">
                        {step.pct !== null && (
                          <span
                            className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-md"
                            style={{ background: 'rgba(116,250,165,0.08)', color: C.orbital }}
                          >
                            {step.pct}%
                          </span>
                        )}
                        <span className="font-mono text-sm font-bold text-white">{step.value}</span>
                      </div>
                    </div>
                    <div className="h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }}>
                      <div
                        className="funnel-bar"
                        style={{ width: `${step.ref > 0 ? (step.value / step.ref) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Coluna Direita ─────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 flex flex-col gap-5">

            {/* Resultados */}
            <div>
              <SectionTitle className="mb-4">Resultados Mensais</SectionTitle>

              <div className="grid grid-cols-2 gap-3">
                {/* Card destaque — ocupa a coluna inteira na linha 1 */}
                <div className="col-span-2 sm:col-span-1">
                  <FeaturedCard
                    title="Faturamento"
                    value={fmtBRL(m.faturamento)}
                    icon={<DollarSign size={17} />}
                  />
                </div>

                <MetricCard animClass="anim-card-2"
                  title="Número de Vendas"
                  value={Math.round(m.vendas).toString()}
                  subtitle={`${Math.round(m.leads)} leads gerados`}
                  icon={<ShoppingCart size={17} />}
                />

                <MetricCard animClass="anim-card-3"
                  title="CAC"
                  value={fmtBRL(m.cac)}
                  subtitle="Custo de Aquisição"
                  icon={<Target size={17} />}
                />

                <MetricCard animClass="anim-card-4"
                  title="ROAS"
                  value={`${m.roas.toFixed(2)}x`}
                  subtitle="Return on Ad Spend"
                  icon={<TrendingUp size={17} />}
                />

                <MetricCard animClass="anim-card-5"
                  title="Custo por Call"
                  value={fmtBRL(m.custoPorCall)}
                  subtitle={`${Math.round(m.calls)} calls realizadas`}
                  icon={<Phone size={17} />}
                />

                <MetricCard animClass="anim-card-6"
                  title="Equipe Necessária"
                  value={`${plural(m.sdrs,'SDR','SDRs')} · ${plural(m.closers,'Closer','Closers')}`}
                  subtitle="Para essa operação"
                  icon={<Users size={17} />}
                />
              </div>
            </div>

            {/* Projeção */}
            <div className="card-base rounded-2xl p-5 anim-chart">
              {/* Tabs */}
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-bold text-white">
                  Projeção de Faturamento
                  <span className="font-mono text-xs ml-2" style={{ color: C.muted }}>
                    ({periodo} meses · +{taxaCrescimento}%/mês)
                  </span>
                </p>
                <div className="flex gap-1.5">
                  {([6, 12, 24] as const).map(p => (
                    <button
                      key={p}
                      onClick={() => setPeriodo(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all duration-200 ${periodo === p ? 'tab-active' : 'tab-inactive'}`}
                    >
                      {p}m
                    </button>
                  ))}
                </div>
              </div>

              <ResponsiveContainer width="100%" height={210}>
                <AreaChart data={projecao} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor={C.orbital} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={C.orbital} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="mes"
                    tick={{ fill: C.faint, fontSize: 10, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.07)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={fmtBRLk}
                    tick={{ fill: C.faint, fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="faturamento"
                    stroke={C.orbital}
                    strokeWidth={2}
                    fill="url(#gradGreen)"
                    dot={false}
                    activeDot={{ r: 5, fill: C.orbital, stroke: C.noturno, strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Insights */}
            <div className="anim-insights">
              <SectionTitle className="mb-3">Insights e Recomendações</SectionTitle>
              <div className="flex flex-col gap-2.5">
                {insights.map((ins, i) => (
                  <InsightCard key={i} {...ins} />
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ══ FOOTER ════════════════════════════════════════════════════════════ */}
      <footer
        className="mt-10 py-5 text-center text-[11px] border-t"
        style={{ color: C.faint, borderColor: 'rgba(116,250,165,0.07)' }}
      >
        © {new Date().getFullYear()} Orbion · Calculadora de Métricas de Funil de Vendas
      </footer>
    </div>
  )
}
