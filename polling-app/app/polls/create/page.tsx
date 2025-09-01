import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import CreatePollForm from '@/components/polls/CreatePollForm'

export default async function CreatePollPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/signin')
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Poll</h1>
          <p className="mt-2 text-lg text-gray-600">
            Ask a question and get answers from your audience
          </p>
        </div>
        <CreatePollForm userId={user.id} />
      </div>
    </div>
  )
}
