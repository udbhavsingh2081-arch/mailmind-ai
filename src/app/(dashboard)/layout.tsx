import { auth } from '@/auth'

export default async function DashboardLayout(props: { children: React.ReactNode }) {
  const session = await auth()
  
  const user = session?.user || {
    name: 'Gmail AI User',
    email: 'user@gmail.com',
    image: null,
  }
  
  return (
    <div className="h-screen w-screen bg-background overflow-hidden">
      {props.children}
    </div>
  )
}
