import { Navigate } from 'react-router-dom'

export function ChoixModulePage() {
  return <Navigate to="/connexion?module=ENTREPRISE" replace />
}
