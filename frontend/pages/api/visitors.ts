import type { NextApiRequest, NextApiResponse } from 'next';

// This is a mock implementation. Replace with actual database calls later
let visitorCount = 0;

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'GET') {
    visitorCount++;
    res.status(200).json({ count: visitorCount });
  } else {
    res.status(405).json({ message: 'Method not allowed' });
  }
}