import { Metadata } from 'next'

const ogImage =
  '/api/og?title=Variational%20JEPA%20for%20Dementia%20Staging%20From%20Brain%20MRI&description=Submitted%20to%20IEEE%20ISBI%202027%3A%20with%20a%20quarter%20of%20the%20pre-training%20data%20the%20variational%20models%20were%20generally%20stronger%2C%20and%20with%20all%20of%20it%20the%20standard%20Neuro-JEPA%20pulled%20ahead&type=research&tags=PyTorch,3D%20ViT,JEPA,Brain%20MRI'

export const metadata: Metadata = {
  title: 'Variational JEPA for Dementia Staging From Brain MRI | Sohail Gidwani',
  description:
    'Second-author paper submitted to IEEE ISBI 2027. A 3D Vision Transformer pre-trained on 16,024 T1 brain MRI scans from four cohorts: with a quarter of the data a variational JEPA was generally stronger than a matched Neuro-JEPA, and with all of it the standard model pulled ahead.',
  keywords: ['Variational JEPA', 'Neuro-JEPA', 'Self-Supervised Learning', 'Brain MRI', 'Dementia Staging', 'Vision Transformer', 'ISBI 2027', 'Sohail Gidwani'],
  authors: [{ name: 'Sohail Gidwani', url: 'https://sohailgidwani.app' }],
  alternates: {
    canonical: '/research/variational-jepa',
  },
  openGraph: {
    title: 'Variational JEPA for Dementia Staging From Brain MRI | Sohail Gidwani',
    description:
      'Submitted to IEEE ISBI 2027: with a quarter of the pre-training data the variational models were generally stronger, and with all of it the standard Neuro-JEPA pulled ahead.',
    url: 'https://sohailgidwani.app/research/variational-jepa',
    siteName: 'Sohail Gidwani Portfolio',
    images: [
      {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: 'Variational JEPA for Dementia Staging From Brain MRI | Sohail Gidwani',
      },
    ],
    locale: 'en_US',
    type: 'article',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Variational JEPA for Dementia Staging From Brain MRI | Sohail Gidwani',
    description: 'A low-data advantage for variational JEPA on brain MRI. Submitted to IEEE ISBI 2027.',
    images: [ogImage],
    creator: '@sohailgidwani',
  },
}

export default function VariationalJepaLayout({ children }: { children: React.ReactNode }) {
  return children
}
