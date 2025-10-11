import RootLayout from '@/components/layouts/RootLayout';

export default function Documentation() {
  return (
    <RootLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold">Documentation</h1>
        <div className="prose prose-lg dark:prose-invert">
          <h2>Getting Started</h2>
          <p>Welcome to our documentation! Here's how to get started with our platform.</p>
          
          <h3>Quick Start</h3>
          <ol>
            <li>Sign up for an account</li>
            <li>Set up your profile</li>
            <li>Start your first chat</li>
          </ol>

          <h3>Key Features</h3>
          <ul>
            <li>Real-time chat with AI</li>
            <li>Support ticket system</li>
            <li>Feature request voting</li>
            <li>Comprehensive documentation</li>
          </ul>
        </div>
      </div>
    </RootLayout>
  );
}