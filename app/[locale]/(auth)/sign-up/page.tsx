import { SignUpForm } from '@/_pages/sign-up'
import { enabledSocialProviders } from '@/shared/auth/index.server'

export default function Page() {
  return <SignUpForm providers={enabledSocialProviders} />
}
