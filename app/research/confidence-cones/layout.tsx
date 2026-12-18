import { Metadata } from 'next'

const ogImage =
  '/api/og?title=How%20Much%20Does%20AI%20Model%20Performance%20Vary%20with%20Training%20Sample%20Size%3F&description=Submitted%20to%20Frontiers%20in%20Applied%20Mathematics%20and%20Statistics%3A%20retraining%20the%20encoder%20from%20scratch%20made%20the%20uncertainty%20band%207%20to%2014%20times%20wider%20than%20a%20frozen%20encoder&type=research&tags=Scaling%20Laws,Uncertainty,Brain%20MRI'

export const metadata: Metadata = {
  title: 'How Much Does AI Model Performance Vary with Training Sample Size? | Sohail Gidwani',
  description:
    'Second-author paper submitted to Frontiers in Applied Mathematics and Statistics. For Alzheimer\'s classifiers on brain MRI, the uncertainty band on accuracy was 7.1 to 14.4 times wider when the encoder was retrained from scratch than when it was frozen; pretrained starting weights avoided most of it.',
  keywords: ['Data Scaling Laws', 'Confidence Cone', 'Uncertainty Quantification', 'Effective Rank', 'Brain MRI', 'Alzheimer\'s Disease', 'Sohail Gidwani'],
  authors: [{ name: 'Sohail Gidwani', url: 'https://sohailgidwani.app' }],
  alternates: {
    canonical: '/research/confidence-cones',
  },
  openGraph: {
    title: 'How Much Does AI Model Performance Vary with Training Sample Size? | Sohail Gidwani',
    description:
      'Submitted to Frontiers in Applied Mathematics and Statistics: retraining the encoder from scratch made the uncertainty band 7 to 14 times wider than a frozen encoder.',
    url: 'https://sohailgidwani.app/research/confidence-cones',
    siteName: 'Sohail Gidwani Portfolio',
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: 'How Much Does AI Model Performance Vary with Training Sample Size? | Sohail Gidwani',
      },
    ],
    locale: 'en_US',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How Much Does AI Model Performance Vary with Training Sample Size? | Sohail Gidwani',
    description: 'Confidence cones for data-scaling curves. Submitted to Frontiers in Applied Mathematics and Statistics.',
    images: [ogImage],
    creator: '@sohailgidwani',
  },
}

export default function ConfidenceConesLayout({ children }: { children: React.ReactNode }) {
  return children
}
