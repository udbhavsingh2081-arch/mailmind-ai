import { auth } from '@/auth'
import { EmailClientWorkspace } from '@/components/email-client/workspace'

export default async function Home() {
  const session = await auth()
  
  const user = session?.user || {
    name: 'Gmail AI User',
    email: 'user@gmail.com',
    image: null,
  }

  return <EmailClientWorkspace user={user} />
}
