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

// Converte string de input para número (aceita vírgula ou ponto como decimal)
const toNum = (s: string): number => {
  if (!s.trim()) return 0
  // Permite formatos como "10.000" (mil separador) ou "10,5" (decimal)
  const cleaned = s.replace(/\./g, '').replace(',', '.')
  const n = parseFloat(cleaned)
  return isNaN(n) ? 0 : n
}

// ─── Logo ─────────────────────────────────────────────────────────────────────
function OrbionIcon({ size = 44 }: { size?: number }) {
  return (
    <img src="/logo.png" alt="Orbion" width={size} height={size} style={{ objectFit: 'contain' }} />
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
          style={{ background: '#0d1a2e', border: `1px solid rgba(116,250,165,0.2)`, color: '#94a3b8' }}
        >
          {text}
        </div>
      )}
    </div>
  )
}

// ─── Campo de Input ───────────────────────────────────────────────────────────
// Usa type="text" + inputMode="decimal" para evitar qualquer travamento do cursor
// e permitir apagar/redigitar livremente.
interface InputFieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  prefix?: string
  suffix?: string
  tooltip?: string
}

function InputField({ label, value, onChange, placeholder, prefix, suffix, tooltip }: InputFieldProps) {
  return (
    <div className="mb-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: C.muted }}>
          {label}
        </span>
        {tooltip && <FieldTooltip text={tooltip} />}
      </div>

      <div
        className="input-wrap flex items-center rounded-xl overflow-hidden transition-all duration-200"
        style={{ background: 'rgba(6,12,26,0.7)', border: '1px solid rgba(71,85,105,0.4)' }}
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
          type="text"
          inputMode="decimal"
          value={value}
          placeholder={placeholder ?? '—'}
          onChange={e => onChange(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600"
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

// ─── Card Destaque (Faturamento) ──────────────────────────────────────────────
function FeaturedCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return (
    <div
      className="card-featured rounded-2xl p-5 flex flex-col justify-between gap-3 anim-card-1"
      style={{ background: `linear-gradient(135deg, ${C.orbital} 0%, #3dd68c 45%, ${C.profundo} 100%)` }}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-[0.12em]" style={{ color: '#0d3320' }}>
          {title}
        </span>
        <div className="rounded-xl p-2 shrink-0" style={{ background: 'rgba(10,17,35,0.18)', color: C.noturno }}>
          {icon}
        </div>
      </div>
      <span className="font-mono text-3xl font-bold leading-none" style={{ color: C.noturno }}>
        {value}
      </span>
    </div>
  )
}

// ─── Card Métrica Normal ──────────────────────────────────────────────────────
function MetricCard({ title, value, subtitle, icon, animClass }: {
  title: string; value: string; subtitle?: string; icon: React.ReactNode; animClass: string
}) {
  return (
    <div className={`card-base rounded-2xl p-5 flex flex-col justify-between gap-2 cursor-default ${animClass}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.11em] leading-tight" style={{ color: C.faint }}>
          {title}
        </span>
        <div className="rounded-xl p-2 shrink-0" style={{ background: 'rgba(116,250,165,0.08)', color: C.orbital }}>
          {icon}
        </div>
      </div>
      <div>
        <span className="font-mono text-2xl font-bold text-white block leading-tight">{value}</span>
        {subtitle && <span className="text-xs mt-1 block" style={{ color: C.faint }}>{subtitle}</span>}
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
        {isWarn ? <AlertTriangle size={15} color="#fb923c" /> : <CheckCircle2 size={15} color={C.orbital} />}
      </div>
      <div>
        <p className="text-sm font-semibold mb-0.5" style={{ color: isWarn ? '#fb923c' : C.orbital }}>{title}</p>
        <p className="text-xs leading-relaxed" style={{ color: '#94a3b8' }}>{description}</p>
      </div>
    </div>
  )
}

// ─── Tooltip do gráfico ───────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-4 py-3 shadow-2xl" style={{ background: '#0d1a2e', border: `1px solid rgba(116,250,165,0.25)` }}>
      <p className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: C.muted }}>{label}</p>
      <p className="font-mono font-bold text-base" style={{ color: C.orbital }}>{fmtBRL(payload[0].value)}</p>
    </div>
  )
}

// ─── Título de Seção ──────────────────────────────────────────────────────────
function SectionTitle({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={`section-title flex items-center text-base font-bold text-white ${className}`}>
      {children}
    </h2>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {

  // ── Inputs básicos — iniciam VAZIOS ──
  const [investimento,       setInvestimento]       = useState('')
  const [precoLead,          setPrecoLead]          = useState('')
  const [taxaAgendamento,    setTaxaAgendamento]    = useState('')
  const [taxaComparecimento, setTaxaComparecimento] = useState('')
  const [taxaConversao,      setTaxaConversao]      = useState('')
  const [ticketMedio,        setTicketMedio]        = useState('')

  // ── Avançado — também iniciam vazios ──
  const [showAdvanced,    setShowAdvanced]    = useState(false)
  const [taxaCrescimento, setTaxaCrescimento] = useState('')
  const [custoFixo,       setCustoFixo]       = useState('')
  const [ltvMeses,        setLtvMeses]        = useState('')

  // ── Período de projeção ──
  const [periodo, setPeriodo] = useState<6 | 12 | 24>(12)

  // ── Verifica se há dados suficientes para calcular ──
  const temDados = toNum(investimento) > 0 && toNum(precoLead) > 0 && toNum(ticketMedio) > 0

  // ── Cálculos do funil ──
  const m = useMemo(() => {
    const inv  = toNum(investimento)
    const pl   = toNum(precoLead)
    const ta   = toNum(taxaAgendamento)
    const tc   = toNum(taxaComparecimento)
    const tv   = toNum(taxaConversao)
    const tm   = toNum(ticketMedio)
    const cf   = toNum(custoFixo)
    const ltv  = Math.max(1, toNum(ltvMeses) || 3)

    const leads        = pl  > 0  ? inv / pl : 0
    const agendamentos = leads     * (ta / 100)
    const calls        = agendamentos * (tc / 100)
    const vendas       = calls     * (tv / 100)
    const faturamento  = vendas    * tm
    const custoTotal   = inv + cf
    const cac          = vendas > 0 ? custoTotal  / vendas : 0
    const roas         = inv    > 0 ? faturamento / inv    : 0
    const custoPorCall = calls  > 0 ? custoTotal  / calls  : 0
    const sdrs         = leads > 0 ? Math.max(1, Math.ceil(leads / SDR_CAPACITY))    : 0
    const closers      = calls > 0 ? Math.max(1, Math.ceil(calls / CLOSER_CAPACITY)) : 0
    const ltvCac       = cac > 0 ? (tm * ltv) / cac : 0
    const cacPct       = tm  > 0 ? (cac / tm) * 100  : 0

    return { leads, agendamentos, calls, vendas, faturamento, cac, roas, custoPorCall, sdrs, closers, ltvCac, cacPct }
  }, [investimento, precoLead, taxaAgendamento, taxaComparecimento, taxaConversao, ticketMedio, custoFixo, ltvMeses])

  // ── Valor a exibir nos cards — "—" enquanto vazio ──
  const d = {
    faturamento:  temDados ? fmtBRL(m.faturamento)    : '—',
    vendas:       temDados ? Math.round(m.vendas).toString() : '—',
    leads:        temDados ? `${Math.round(m.leads)} leads gerados` : undefined,
    cac:          temDados ? fmtBRL(m.cac)            : '—',
    roas:         temDados ? `${m.roas.toFixed(2)}x`  : '—',
    custoPorCall: temDados ? fmtBRL(m.custoPorCall)   : '—',
    calls:        temDados ? `${Math.round(m.calls)} calls realizadas` : undefined,
    equipe:       temDados ? `${plural(m.sdrs,'SDR','SDRs')} · ${plural(m.closers,'Closer','Closers')}` : '—',
  }

  // ── KPIs do header ──
  const kpiHeader = [
    { label: 'Faturamento', value: d.faturamento },
    { label: 'ROAS',        value: d.roas },
    { label: 'CAC',         value: d.cac },
  ]

  // ── Taxa de crescimento para exibição ──
  const crescNum = toNum(taxaCrescimento) || 0

  // ── Projeção ──
  const projecao = useMemo(() =>
    Array.from({ length: periodo }, (_, i) => ({
      mes: `Mês ${i + 1}`,
      faturamento: Math.round(m.faturamento * Math.pow(1 + crescNum / 100, i)),
    })),
    [m.faturamento, crescNum, periodo]
  )

  // ── Insights — só exibe quando há dados ──
  type InsightType = { type: 'warning' | 'success'; title: string; description: string }
  const insights = useMemo<InsightType[]>(() => {
    if (!temDados) return []
    const list: InsightType[] = []

    list.push(m.cacPct > 30
      ? { type: 'warning', title: 'CAC elevado',
          description: `Seu CAC representa ${m.cacPct.toFixed(1)}% do ticket médio — acima do limite saudável de 30%. Reduza o custo de aquisição ou aumente o ticket.` }
      : { type: 'success', title: 'CAC saudável',
          description: `Seu CAC representa ${m.cacPct.toFixed(1)}% do ticket médio, dentro do limite de 30%. Boa eficiência de aquisição!` }
    )

    list.push(m.ltvCac >= 3
      ? { type: 'success', title: 'Ótima relação LTV/CAC',
          description: `Sua relação LTV/CAC está em ${m.ltvCac.toFixed(1)}x — modelo sustentável e escalável. O mínimo recomendado é 3x.` }
      : { type: 'warning', title: 'LTV/CAC precisa melhorar',
          description: `Sua relação LTV/CAC está em ${m.ltvCac.toFixed(1)}x. O ideal é acima de 3x. Reduza o CAC ou aumente a retenção.` }
    )

    if (m.roas > 0 && m.roas < 2)
      list.push({ type: 'warning', title: 'ROAS abaixo do recomendado',
        description: `ROAS de ${m.roas.toFixed(2)}x está abaixo de 2x. Otimize campanhas ou reduza o custo por lead.` })
    else if (m.roas >= 4)
      list.push({ type: 'success', title: 'ROAS excelente',
        description: `ROAS de ${m.roas.toFixed(2)}x — excelente retorno em mídia! Continue escalando esse investimento.` })

    const tc = toNum(taxaComparecimento)
    if (tc > 0 && tc < 50)
      list.push({ type: 'warning', title: 'Taxa de comparecimento baixa',
        description: `Apenas ${tc}% dos agendados comparecem. Implemente lembretes automáticos e confirmações de presença.` })

    return list
  }, [m, temDados, taxaComparecimento])

  // ── Funil visual ──
  const funnelSteps = [
    { label: 'Leads',        value: Math.round(m.leads),        pct: null,                       ref: Math.round(m.leads) },
    { label: 'Agendamentos', value: Math.round(m.agendamentos), pct: toNum(taxaAgendamento),     ref: Math.round(m.leads) },
    { label: 'Calls',        value: Math.round(m.calls),        pct: toNum(taxaComparecimento),  ref: Math.round(m.leads) },
    { label: 'Vendas',       value: Math.round(m.vendas),       pct: toNum(taxaConversao),       ref: Math.round(m.leads) },
  ]

  // ─── JSX ─────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen">

      {/* ══ HEADER ══════════════════════════════════════════════════════════════ */}
      <header
        className="anim-header pt-10 pb-8 px-4 text-center relative overflow-hidden"
        style={{
          background: `linear-gradient(180deg, rgba(10,17,35,0.95) 0%, rgba(6,12,26,0.6) 100%)`,
          borderBottom: `1px solid rgba(116,250,165,0.1)`,
        }}
      >
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse 60% 80% at 50% 0%, rgba(116,250,165,0.07) 0%, transparent 70%)',
        }} />

        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="flex items-center justify-center gap-4 mb-3">
            <OrbionIcon size={52} />
            <div className="text-left">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] mb-0.5" style={{ color: C.orbital }}>
                Orbion Analytics
              </p>
              <h1 className="text-2xl md:text-[2rem] font-extrabold leading-tight text-white" style={{ letterSpacing: '-0.02em' }}>
                Calculadora de Métricas
              </h1>
            </div>
          </div>

          <p className="text-sm max-w-xs mx-auto leading-relaxed" style={{ color: C.muted }}>
            Projete o desempenho do seu funil de vendas com precisão profissional
          </p>

          {/* KPIs rápidos */}
          <div
            className="mt-6 inline-flex items-center gap-6 rounded-2xl px-6 py-3"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            {kpiHeader.map((kpi, i) => (
              <div key={i} className={i > 0 ? 'pl-6 border-l' : ''} style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                <p className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: C.muted }}>{kpi.label}</p>
                <p className="font-mono font-bold text-sm mt-0.5" style={{ color: temDados ? '#fff' : C.faint }}>{kpi.value}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ══ CONTEÚDO ════════════════════════════════════════════════════════════ */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── Coluna esquerda ─────────────────────────────────────────────── */}
          <div className="w-full lg:w-[268px] shrink-0 flex flex-col gap-4">

            {/* Painel de inputs */}
            <div className="card-base rounded-2xl p-5 anim-panel">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-4" style={{ color: C.orbital }}>
                Dados de Entrada
              </p>

              <InputField label="Investimento Mensal" value={investimento} onChange={setInvestimento}
                prefix="R$" placeholder="Ex: 10000"
                tooltip="Total investido em tráfego pago por mês." />
              <InputField label="Preço por Lead" value={precoLead} onChange={setPrecoLead}
                prefix="R$" placeholder="Ex: 50"
                tooltip="Custo médio para gerar um lead qualificado." />
              <InputField label="Taxa de Agendamento" value={taxaAgendamento} onChange={setTaxaAgendamento}
                suffix="%" placeholder="Ex: 30"
                tooltip="% dos leads que agendam uma call de vendas." />
              <InputField label="Taxa de Comparecimento" value={taxaComparecimento} onChange={setTaxaComparecimento}
                suffix="%" placeholder="Ex: 70"
                tooltip="% dos agendamentos que realmente comparecem." />
              <InputField label="Taxa de Conversão" value={taxaConversao} onChange={setTaxaConversao}
                suffix="%" placeholder="Ex: 25"
                tooltip="% das calls realizadas que viram venda." />
              <InputField label="Ticket Médio" value={ticketMedio} onChange={setTicketMedio}
                prefix="R$" placeholder="Ex: 2000"
                tooltip="Valor médio de cada venda realizada." />

              {/* Avançado */}
              {showAdvanced && (
                <div className="mt-3 pt-3 border-t" style={{ borderColor: 'rgba(116,250,165,0.1)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-3" style={{ color: C.orbital }}>
                    Avançado
                  </p>
                  <InputField label="Crescimento Mensal" value={taxaCrescimento} onChange={setTaxaCrescimento}
                    suffix="%" placeholder="Ex: 8"
                    tooltip="Taxa de crescimento composto aplicada à projeção." />
                  <InputField label="Custo Fixo da Equipe" value={custoFixo} onChange={setCustoFixo}
                    prefix="R$" placeholder="Ex: 5000"
                    tooltip="Salários e encargos mensais da equipe de vendas." />
                  <InputField label="Meses de LTV" value={ltvMeses} onChange={setLtvMeses}
                    suffix="meses" placeholder="Ex: 3"
                    tooltip="Tempo médio de permanência de um cliente ativo." />
                </div>
              )}

              <button
                onClick={() => setShowAdvanced(p => !p)}
                className="w-full mt-3 py-2.5 text-[11px] font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-all duration-200"
                style={{ background: 'rgba(116,250,165,0.06)', border: `1px solid rgba(116,250,165,0.18)`, color: C.orbital }}
              >
                {showAdvanced
                  ? <><ChevronUp size={13} /> Ocultar modo avançado</>
                  : <><ChevronDown size={13} /> Modo avançado</>}
              </button>
            </div>

            {/* Funil de conversão */}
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
                        {step.pct !== null && step.pct > 0 && (
                          <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-md"
                            style={{ background: 'rgba(116,250,165,0.08)', color: C.orbital }}>
                            {step.pct}%
                          </span>
                        )}
                        <span className="font-mono text-sm font-bold" style={{ color: temDados ? '#fff' : C.faint }}>
                          {temDados ? step.value : '—'}
                        </span>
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

          {/* ── Coluna direita ──────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 flex flex-col gap-5">

            {/* Cards de resultados */}
            <div>
              <SectionTitle className="mb-4">Resultados Mensais</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <FeaturedCard title="Faturamento" value={d.faturamento} icon={<DollarSign size={17} />} />
                </div>
                <MetricCard animClass="anim-card-2" title="Número de Vendas"
                  value={d.vendas} subtitle={d.leads} icon={<ShoppingCart size={17} />} />
                <MetricCard animClass="anim-card-3" title="CAC"
                  value={d.cac} subtitle="Custo de Aquisição" icon={<Target size={17} />} />
                <MetricCard animClass="anim-card-4" title="ROAS"
                  value={d.roas} subtitle="Return on Ad Spend" icon={<TrendingUp size={17} />} />
                <MetricCard animClass="anim-card-5" title="Custo por Call"
                  value={d.custoPorCall} subtitle={d.calls} icon={<Phone size={17} />} />
                <MetricCard animClass="anim-card-6" title="Equipe Necessária"
                  value={d.equipe} subtitle="Para essa operação" icon={<Users size={17} />} />
              </div>
            </div>

            {/* Gráfico de projeção */}
            <div className="card-base rounded-2xl p-5 anim-chart">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-bold text-white">
                  Projeção de Faturamento
                  <span className="font-mono text-xs ml-2" style={{ color: C.muted }}>
                    ({periodo} meses{crescNum > 0 ? ` · +${crescNum}%/mês` : ''})
                  </span>
                </p>
                <div className="flex gap-1.5">
                  {([6, 12, 24] as const).map(p => (
                    <button key={p} onClick={() => setPeriodo(p)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all duration-200 ${periodo === p ? 'tab-active' : 'tab-inactive'}`}>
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
                      <stop offset="100%" stopColor={C.orbital} stopOpacity={0.0}  />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="mes"
                    tick={{ fill: C.faint, fontSize: 10, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                    axisLine={{ stroke: 'rgba(255,255,255,0.07)' }} tickLine={false} />
                  <YAxis tickFormatter={fmtBRLk}
                    tick={{ fill: C.faint, fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                    axisLine={false} tickLine={false} width={58} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="faturamento"
                    stroke={C.orbital} strokeWidth={2} fill="url(#gradGreen)"
                    dot={false} activeDot={{ r: 5, fill: C.orbital, stroke: C.noturno, strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Insights */}
            <div className="anim-insights">
              <SectionTitle className="mb-3">Insights e Recomendações</SectionTitle>
              {insights.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  {insights.map((ins, i) => <InsightCard key={i} {...ins} />)}
                </div>
              ) : (
                <div
                  className="rounded-2xl p-6 text-center"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)' }}
                >
                  <p className="text-sm" style={{ color: C.faint }}>
                    Preencha os dados de entrada para ver os insights e recomendações.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* ══ FOOTER ══════════════════════════════════════════════════════════════ */}
      <footer className="mt-10 py-5 text-center text-[11px] border-t" style={{ color: C.faint, borderColor: 'rgba(116,250,165,0.07)' }}>
        © {new Date().getFullYear()} Orbion · Calculadora de Métricas de Funil de Vendas
      </footer>
    </div>
  )
}
