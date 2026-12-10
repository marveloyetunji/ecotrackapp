export const STYLE = {
  pending: 'bg-amber-50 text-amber-800',
  approved: 'bg-teal-50 text-teal-800',
  assigned: 'bg-blue-50 text-blue-800',
  in_progress: 'bg-orange-50 text-orange-800',
  collected: 'bg-green-100 text-green-800',
  rejected: 'bg-red-50 text-red-800',
  cancelled: 'bg-gray-100 text-gray-700',
}

export const LABEL = {
  pending: 'Received', approved: 'Approved', assigned: 'Collector assigned',
  in_progress: 'Being attended to', collected: 'Completed',
  rejected: 'Rejected', cancelled: 'Cancelled',
}

export const RANK = { pending: 0, approved: 1, assigned: 2, in_progress: 3, collected: 4 }

export function Badge({ status }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${STYLE[status] || 'bg-gray-100 text-gray-700'}`}>
      {LABEL[status] || status}
    </span>
  )
}
