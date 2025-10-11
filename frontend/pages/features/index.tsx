import RootLayout from '@/components/layouts/RootLayout';

export default function FeatureRequests() {
  return (
    <RootLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold">Feature Requests</h1>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">New Feature Request</h2>
            <p className="text-gray-600">Have an idea for a new feature? Submit it here.</p>
            <button className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
              Submit Request
            </button>
          </div>
          <div className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Browse Requests</h2>
            <p className="text-gray-600">View and vote on existing feature requests.</p>
            <button className="mt-4 rounded-lg bg-gray-600 px-4 py-2 text-white hover:bg-gray-700">
              View All
            </button>
          </div>
        </div>
      </div>
    </RootLayout>
  );
}