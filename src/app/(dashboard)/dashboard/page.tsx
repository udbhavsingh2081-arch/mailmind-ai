import { auth } from '@/auth'
import { cookies } from 'next/headers'
import { EmailClientWorkspace } from '@/components/email-client/workspace'

export default async function DashboardPage() {
  const session = await auth()
  const cookieStore = await cookies()
  const isDemoCookie = cookieStore.get('mailmind_demo')?.value === 'true'

  const user = session?.user || {
    name: 'Demo Founder',
    email: 'demo@mailmind.ai',
    image: null,
  }

  return <EmailClientWorkspace user={user} />
}
