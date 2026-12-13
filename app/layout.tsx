import type {Metadata} from 'next';
import './styles.css';


export const metadata: Metadata = {title: 'Given Zulu | Quotations', description: 'Quotation PDF generator'};
export default function RootLayout({children}: Readonly<{ children: React.ReactNode }>) {
    return <html lang="en">
    <body>{children}</body>
    </html>;
}
