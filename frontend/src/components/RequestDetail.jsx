import { Badge, fmtDateTime } from './ui'

/** Read-only view of a supply request: header info, item lines, decision and release info. */
export default function RequestDetail({ req, showStock = true }) {
  const decision = req.approvals?.[0]
  return (
    <div className="space-y-4 text-sm">
      <div className="grid gap-3 sm:grid-cols-3">
        <Info label="Request No."><span className="font-mono font-semibold">{req.request_no}</span></Info>
        <Info label="Status"><Badge value={req.status} /></Info>
        <Info label="Date Requested">{fmtDateTime(req.request_date)}</Info>
        <Info label="Requester">{req.requester_name}{req.requester_position ? ` — ${req.requester_position}` : ''}</Info>
        <Info label="Department">{req.department}</Info>
        <Info label="Remarks">{req.remarks || '—'}</Info>
        <div className="sm:col-span-3"><Info label="Purpose">{req.purpose}</Info></div>
      </div>

      {req.requester_signature && (
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <div className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">Requester E-Signature (at submission)</div>
          <img src={req.requester_signature} alt="Requester e-signature" className="h-20 rounded border border-slate-200 bg-white" />
        </div>
      )}

      {req.status === 'Rejected' && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-red-800">
          <div className="font-semibold">Rejection reason</div>
          <div>{req.rejection_reason}</div>
          {decision && <div className="mt-1 text-xs opacity-75">by {decision.decided_by_name} · {fmtDateTime(decision.decided_at)}</div>}
        </div>
      )}
      {decision?.decision === 'approved' && (
        <div className="text-xs text-slate-500">Approved by {decision.decided_by_name} on {fmtDateTime(decision.decided_at)}</div>
      )}

      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="table">
          <thead>
            <tr>
              <th>Item</th><th className="text-right">Requested</th>
              {showStock && <th className="text-right">Current Available</th>}
              <th className="text-right">Released</th>
            </tr>
          </thead>
          <tbody>
            {req.items.map((li) => {
              const short = showStock && req.status !== 'Released' && li.available_quantity < li.requested_quantity
              return (
                <tr key={li.id}>
                  <td>
                    <div className="font-medium">{li.item_name}</div>
                    <div className="font-mono text-xs text-slate-500">{li.item_code}</div>
                  </td>
                  <td className="text-right">{li.requested_quantity} {li.unit}</td>
                  {showStock && (
                    <td className={`text-right ${short ? 'font-semibold text-red-600' : ''}`}>
                      {li.available_quantity} {li.unit} {short && <div className="text-xs font-normal">insufficient</div>}
                    </td>
                  )}
                  <td className="text-right">{li.released_quantity ?? '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {req.release && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4">
          <div className="mb-2 font-semibold text-emerald-800">Release information</div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Info label="Released on">{fmtDateTime(req.release.released_at)}</Info>
            <Info label="Released by">{req.release.verified_by_name}</Info>
            <Info label="ID presented">{req.release.id_type_presented} · {req.release.id_number}</Info>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Sig label="Requester signature" src={req.release.requester_signature} />
            <Sig label="Releasing personnel signature" src={req.release.releasing_signature} />
          </div>
        </div>
      )}
    </div>
  )
}

function Info({ label, children }) {
  return (
    <div>
      <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</div>
      <div className="mt-0.5 text-slate-800">{children}</div>
    </div>
  )
}

function Sig({ label, src }) {
  return (
    <div>
      <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</div>
      <img src={src} alt={label} className="mt-1 h-20 rounded border border-slate-200 bg-white" />
    </div>
  )
}
