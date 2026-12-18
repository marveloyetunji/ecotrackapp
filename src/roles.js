// The database keeps the role value "citizen". The app shows it as "Resident".
export const ROLE_LABEL = { citizen: 'Resident', collector: 'Collector', admin: 'Admin' }
export const roleLabel = (r) => ROLE_LABEL[r] || r
