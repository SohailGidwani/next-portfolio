import { Metadata } from 'next'

const ogImage =
  '/api/og?title=Can%20a%20Neural%20Network%20Learn%20How%20Long%20to%20Think%3F&description=A%20looped%20Transformer%20study%20for%20USC%20CSCI%20566%3A%20it%20memorized%20its%20training%20puzzles%2C%20and%2013%20experiments%20found%20where%20it%20broke&type=project&tags=PyTorch,Transformers,scikit-learn,Research'

export const metadata: Metadata = {
  title: 'Can a Neural Network Learn How Long to Think? | Sohail Gidwani',
  description:
    'USC CSCI 566 group project led by Sohail Gidwani. A looped Transformer on matched graph puzzles under an associative and a non-associative rule fit its training puzzles but not new ones, and 13 controlled experiments narrowed down where it broke.',
  keywords: ['Looped Transformer', 'Adaptive Computation', 'Deep Learning', 'PyTorch', 'USC CSCI 566', 'Associativity', 'Sohail Gidwani'],
  authors: [{ name: 'Sohail Gidwani', url: 'https://sohailgidwani.app' }],
  alternates: {
    canonical: '/projects/looped-transformer',
  },
  openGraph: {
    title: 'Can a Neural Network Learn How Long to Think? | Sohail Gidwani',
    description:
      'A looped Transformer study for USC CSCI 566: it memorized its training puzzles, and 13 controlled experiments found where it broke.',
    url: 'https://sohailgidwani.app/projects/looped-transformer',
    siteName: 'Sohail Gidwani Portfolio',
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: 'Can a Neural Network Learn How Long to Think? | Sohail Gidwani',
      },
    ],
    locale: 'en_US',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Can a Neural Network Learn How Long to Think? | Sohail Gidwani',
    description: 'A looped Transformer study for USC CSCI 566, and the 13 experiments that found where it broke.',
    images: [ogImage],
    creator: '@sohailgidwani',
  },
}

export default function LoopedTransformerLayout({ children }: { children: React.ReactNode }) {
  return children
}
