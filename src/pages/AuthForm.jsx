import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Field, Spinner } from '../components/common/Ui'

export function PasswordInput({ id, value, onChange, error, autoComplete, placeholder }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input id={id} type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} placeholder={placeholder}
        className={`input pr-11 ${error ? 'input-error' : ''}`} aria-invalid={!!error} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-900">
        {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
    </div>
  )
}
export function TextInput({ id, error, ...props }) {
  return <input id={id} className={`input ${error ? 'input-error' : ''}`} aria-invalid={!!error} {...props} />
}
export { Field, Spinner }
