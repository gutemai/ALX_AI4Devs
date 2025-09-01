import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default async function Home() {
  const user = await getCurrentUser()
  
  // Redirect authenticated users to dashboard
  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Polling App</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/auth/signin">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/auth/signup">
                <Button>Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
            Create and Share
            <span className="text-blue-600"> Polls</span>
          </h1>
          <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
            Build engaging polls, collect responses, and share results with your audience. 
            Perfect for surveys, voting, and gathering feedback.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="text-lg px-8 py-3">
                Get Started Free
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button variant="outline" size="lg" className="text-lg px-8 py-3">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-gray-900">
            Everything you need to create amazing polls
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Powerful features to help you build, share, and analyze your polls
          </p>
        </div>
        
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Easy Creation</CardTitle>
              <CardDescription>
                Create polls in minutes with our intuitive form builder
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Add multiple options, set expiration dates, and customize your polls 
                with descriptions and settings.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Simple Sharing</CardTitle>
              <CardDescription>
                Share polls via unique links or QR codes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Generate shareable links and QR codes to make it easy for others 
                to find and vote on your polls.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Real-time Results</CardTitle>
              <CardDescription>
                See votes and results as they come in
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Watch results update in real-time with beautiful charts and 
                percentage breakdowns.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>User Authentication</CardTitle>
              <CardDescription>
                Secure accounts and poll management
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Create secure accounts to manage your polls, track responses, 
                and maintain your voting history.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Mobile Friendly</CardTitle>
              <CardDescription>
                Works perfectly on all devices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Responsive design ensures your polls look great and work 
                smoothly on desktop, tablet, and mobile devices.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Analytics</CardTitle>
              <CardDescription>
                Understand your audience better
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Get insights into voting patterns, response rates, and 
                audience engagement with detailed analytics.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Ready to start creating polls?
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Join thousands of users who are already creating engaging polls
            </p>
            <div className="mt-8">
              <Link href="/auth/signup">
                <Button size="lg" className="text-lg px-8 py-3">
                  Create Your First Poll
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center text-gray-600">
            <p>&copy; 2024 Polling App. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
