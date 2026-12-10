const KEY = 'ecotrack-report-draft'
const TTL = 6 * 60 * 60 * 1000

export function loadDraft(uid) {
  try {
    const d = JSON.parse(localStorage.getItem(KEY))
    if (d && d.uid === uid && Date.now() - d.t < TTL) return d
  } catch (e) {}
  return null
}

export function saveDraft(uid, data) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...data, uid, t: Date.now() })) } catch (e) {}
}

export function clearDraft() {
  try { localStorage.removeItem(KEY) } catch (e) {}
}
