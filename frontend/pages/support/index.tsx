import RootLayout from '@/components/layouts/RootLayout';

export default function Support() {
  return (
    <RootLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold">Support</h1>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Create Question</h2>
            <p className="text-gray-600">Have a question? Create a new support ticket here.</p>
            <button className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
              New Question
            </button>
          </div>
          <div className="rounded-lg border p-6">
            <h2 className="mb-4 text-xl font-semibold">Browse Questions</h2>
            <p className="text-gray-600">View and search through existing support questions.</p>
            <button className="mt-4 rounded-lg bg-gray-600 px-4 py-2 text-white hover:bg-gray-700">
              View All
            </button>
          </div>
        </div>
      </div>
    </RootLayout>
  );
}