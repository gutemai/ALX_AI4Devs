import { notFound } from 'next/navigation'
import { getPoll } from '@/lib/actions'
import { getCurrentUser } from '@/lib/auth'
import PollDisplay from '@/components/polls/PollDisplay'

interface PollPageProps {
  params: {
    id: string
  }
}

export default async function PollPage({ params }: PollPageProps) {
  const result = await getPoll(params.id)
  
  if (!result.success) {
    notFound()
  }
  
  const user = await getCurrentUser()

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <PollDisplay poll={result.poll} userId={user?.id} />
      </div>
    </div>
  )
}
