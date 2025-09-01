import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function PollNotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-red-600">Poll Not Found</CardTitle>
          <CardDescription>
            The poll you're looking for doesn't exist or has been removed.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            This could happen if:
          </p>
          <ul className="text-sm text-gray-500 space-y-1 text-left max-w-xs mx-auto">
            <li>• The poll ID is incorrect</li>
            <li>• The poll has been deleted</li>
            <li>• The poll has expired</li>
          </ul>
          <div className="pt-4 space-y-3">
            <Link href="/" className="block">
              <Button className="w-full">
                Go to Home
              </Button>
            </Link>
            <Link href="/auth/signin" className="block">
              <Button variant="outline" className="w-full">
                Sign In
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
