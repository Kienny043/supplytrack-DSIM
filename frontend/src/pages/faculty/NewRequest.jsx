import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../../api'
import { useAuth } from '../../auth'
import SignaturePad from '../../components/SignaturePad'
import { Alert, availabilityLabel, Badge, Field, PageHeader } from '../../components/ui'

const newRow = () => ({ key: Math.random(), item: '', quantity: 1 })

export default function NewRequest() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [rows, setRows] = useState([newRow()])
  const [purpose, setPurpose] = useState('')
  const [remarks, setRemarks] = useState('')
  const [step, setStep] = useState('edit') // edit | review | done
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [created, setCreated] = useState(null)
  const [signature, setSignature] = useState(null)

  useEffect(() => {
    api.get('/items/').then((r) => setItems(r.data))
  }, [])

  const byId = (id) => items.find((i) => String(i.id) === String(id))
  const update = (key, patch) => setRows(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  const chosen = rows.map((r) => String(r.item)).filter(Boolean)

  function toReview(e) {
    e.preventDefault()
    setError('')
    const filled = rows.filter((r) => r.item)
    if (filled.length === 0) return setError('Add at least one item.')
    if (filled.some((r) => !(Number(r.quantity) > 0))) return setError('Each quantity must be at least 1.')
    if (!purpose.trim()) return setError('Purpose is required.')
    setRows(filled)
    setStep('review')
  }

  async function submit() {
    if (!signature) {
      setError('Please draw your e-signature before submitting.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/requests/', {
        purpose,
        remarks,
        requester_signature: signature,
        items: rows.map((r) => ({ item: Number(r.item), requested_quantity: Number(r.quantity) })),
      })
      setCreated(data)
      setStep('done')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  function reset() {
    setRows([newRow()])
    setPurpose('')
    setRemarks('')
    setSignature(null)
    setCreated(null)
    setStep('edit')
  }

  if (step === 'done' && created) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="card p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">✓</div>
          <h1 className="text-xl font-bold">Request Submitted</h1>
          <p className="mt-1 text-sm text-slate-500">Your request number is</p>
          <div className="my-3 font-mono text-3xl font-bold tracking-wide text-accent-700">{created.request_no}</div>
          <div className="mb-6"><Badge value={created.status} /></div>
          <p className="mb-6 text-sm text-slate-500">The Supply Office will review your request. You can track its status in My Requests.</p>
          <div className="flex justify-center gap-2">
            <button className="btn-secondary" onClick={reset}>New Request</button>
            <Link to="/faculty/requests" className="btn-primary">Go to My Requests</Link>
          </div>
        </div>
      </div>
    )
  }

  const steps = (
    <div className="mb-5 flex items-center gap-2 text-sm">
      {['Fill in details', 'Review & submit'].map((s, i) => {
        const active = (i === 0 && step === 'edit') || (i === 1 && step === 'review')
        return (
          <div key={s} className="flex items-center gap-2">
            {i > 0 && <span className="h-px w-8 bg-slate-300" />}
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${active ? 'bg-accent-600 text-white' : 'bg-slate-200 text-slate-600'}`}>{i + 1}</span>
            <span className={active ? 'font-semibold text-slate-900' : 'text-slate-500'}>{s}</span>
          </div>
        )
      })}
    </div>
  )

  return (
    <>
      <PageHeader title="Send Supplies Request" subtitle="Request supplies from the Supply Office" />
      {steps}
      <Alert onClose={() => setError('')}>{error}</Alert>

      <div className="card mb-5 grid gap-4 p-5 sm:grid-cols-3">
        <Field label="Requester"><input className="input" value={user.name || user.username} disabled /></Field>
        <Field label="Department"><input className="input" value={user.department || '—'} disabled /></Field>
        <Field label="Position"><input className="input" value={user.position || '—'} disabled /></Field>
      </div>

      {step === 'edit' ? (
        <form onSubmit={toReview} className="card space-y-5 p-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label mb-0">Items</span>
              <button type="button" className="btn-secondary py-1 text-xs" onClick={() => setRows([...rows, newRow()])}>+ Add item row</button>
            </div>
            <div className="space-y-2">
              {rows.map((r, idx) => {
                const it = byId(r.item)
                return (
                  <div key={r.key} className="flex flex-wrap items-center gap-2 rounded-md border border-slate-200 p-2">
                    <span className="w-6 text-center text-xs text-slate-400">{idx + 1}</span>
                    <select className="input min-w-56 flex-1" value={r.item} onChange={(e) => update(r.key, { item: e.target.value })}>
                      <option value="">Select an item…</option>
                      {items.map((i) => (
                        <option key={i.id} value={i.id} disabled={chosen.includes(String(i.id)) && String(i.id) !== String(r.item)}>
                          {i.name} — {i.available_quantity} {i.unit} available
                        </option>
                      ))}
                    </select>
                    <input className="input w-24" type="number" min="1" value={r.quantity} onChange={(e) => update(r.key, { quantity: e.target.value })} />
                    <span className="w-14 text-xs text-slate-500">{it?.unit || ''}</span>
                    {it && <Badge value={availabilityLabel(it.status)} />}
                    <button type="button" className="px-2 text-lg text-slate-400 hover:text-red-600 disabled:opacity-30" disabled={rows.length === 1} onClick={() => setRows(rows.filter((x) => x.key !== r.key))} title="Remove">×</button>
                  </div>
                )
              })}
            </div>
            <p className="mt-2 text-xs text-slate-500">You may request items that are low or out of stock; the custodian will decide based on availability at release time.</p>
          </div>
          <Field label="Purpose"><textarea className="input" rows="2" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Printing of midterm exams for CS 101" required /></Field>
          <Field label="Remarks (optional)"><textarea className="input" rows="2" value={remarks} onChange={(e) => setRemarks(e.target.value)} /></Field>
          <div className="flex justify-end"><button className="btn-primary">Review Request →</button></div>
        </form>
      ) : (
        <div className="card space-y-5 p-5">
          <h2 className="font-semibold">Review your request</h2>
          <div className="overflow-x-auto rounded-md border border-slate-200">
            <table className="table">
              <thead><tr><th>#</th><th>Item</th><th className="text-right">Quantity</th><th>Availability</th></tr></thead>
              <tbody>
                {rows.map((r, i) => {
                  const it = byId(r.item)
                  return (
                    <tr key={r.key}>
                      <td>{i + 1}</td>
                      <td className="font-medium">{it?.name}</td>
                      <td className="text-right">{r.quantity} {it?.unit}</td>
                      <td><Badge value={availabilityLabel(it?.status)} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div><div className="label">Purpose</div><div>{purpose}</div></div>
            <div><div className="label">Remarks</div><div>{remarks || '—'}</div></div>
          </div>
          <div>
            <div className="label mb-1">
              Requester E-Signature <span className="text-red-500">*</span>
            </div>
            <p className="mb-2 text-xs text-slate-500">
              By signing below you confirm that the information above is accurate and that you are requesting these supplies for official use.
            </p>
            <SignaturePad onChange={setSignature} />
            {!signature && error && (
              <p className="mt-1 text-xs text-red-500">Signature is required before submitting.</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <button className="btn-secondary" onClick={() => { setStep('edit'); setSignature(null) }}>← Back to edit</button>
            <button className="btn-primary" disabled={busy || !signature} onClick={submit}>
              {busy ? 'Submitting…' : 'Submit Request'}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
