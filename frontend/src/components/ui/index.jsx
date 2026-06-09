import styles from './ui.module.css'

// ── Button ───────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', onClick, disabled, type = 'button', className = '', style }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={`${styles.btn} ${styles[`btn-${variant}`]} ${styles[`btn-${size}`]} ${className}`}
    >
      {children}
    </button>
  )
}
// ── Input ────────────────────────────────────────
export function Input({ label, error, id, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className={styles.field}>
      {label && <label htmlFor={inputId} className={styles.label}>{label}</label>}
      <input id={inputId} className={`${styles.input} ${error ? styles.inputError : ''}`} {...props} />
      {error && <span className={styles.fieldError}>{error}</span>}
    </div>
  )
}

// ── Textarea ─────────────────────────────────────
export function Textarea({ label, error, id, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className={styles.field}>
      {label && <label htmlFor={inputId} className={styles.label}>{label}</label>}
      <textarea id={inputId} className={`${styles.textarea} ${error ? styles.inputError : ''}`} {...props} />
      {error && <span className={styles.fieldError}>{error}</span>}
    </div>
  )
}

// ── Select ───────────────────────────────────────
export function Select({ label, error, id, children, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
  return (
    <div className={styles.field}>
      {label && <label htmlFor={inputId} className={styles.label}>{label}</label>}
      <select id={inputId} className={`${styles.select} ${error ? styles.inputError : ''}`} {...props}>
        {children}
      </select>
      {error && <span className={styles.fieldError}>{error}</span>}
    </div>
  )
}

// ── Badge ────────────────────────────────────────
const BADGE_COLORS = {
  todo: { bg: '#eef2ff', color: '#4f46e5' },
  inprogress: { bg: '#fffbeb', color: '#b45309' },
  done: { bg: '#f0fdf4', color: '#166534' },
  blocked: { bg: '#fef2f2', color: '#b91c1c' },
  low: { bg: '#f0fdf4', color: '#166534' },
  medium: { bg: '#fffbeb', color: '#b45309' },
  high: { bg: '#fef2f2', color: '#b91c1c' },
  owner: { bg: '#eef2ff', color: '#4f46e5' },
  admin: { bg: '#f0fdf4', color: '#166534' },
  member: { bg: '#f8fafc', color: '#64748b' },
}

export function Badge({ label, type }) {
  const colors = BADGE_COLORS[type] || BADGE_COLORS[label?.toLowerCase()] || { bg: '#f1f5f9', color: '#64748b' }
  return (
    <span className={styles.badge} style={{ background: colors.bg, color: colors.color }}>
      {label}
    </span>
  )
}

// ── Avatar ───────────────────────────────────────
export function Avatar({ name, size = 32, src }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
  const hue = (name || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 360

  if (src) {
    return <img src={src} alt={name} className={styles.avatar} style={{ width: size, height: size }} />
  }

  return (
    <div className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.38, background: `hsl(${hue},55%,60%)` }}>
      {initials}
    </div>
  )
}

// ── Spinner ──────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <svg className={styles.spinner} width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10" strokeLinecap="round" />
    </svg>
  )
}

// ── Empty state ──────────────────────────────────
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className={styles.empty}>
      {icon && <div className={styles.emptyIcon}>{icon}</div>}
      <h3 className={styles.emptyTitle}>{title}</h3>
      {description && <p className={styles.emptyDesc}>{description}</p>}
      {action}
    </div>
  )
}
