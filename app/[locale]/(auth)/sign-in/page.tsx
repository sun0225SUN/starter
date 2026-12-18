import { SignInForm } from '@/_pages/sign-in'
import { enabledSocialProviders } from '@/shared/auth/index.server'

export default function Page() {
  return <SignInForm providers={enabledSocialProviders} />
}
