import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import Nav from "@/components/Nav";
export const metadata = { title: "CodeCraft" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="id" className="dark" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('cc-theme')==='light')document.documentElement.classList.remove('dark')if(localStorage.getItem('cc-lang')==='en')document.documentElement.lang='en'}catch(e){}" }} />
  </head><body><I18nProvider><Nav />{children}</I18nProvider></body></html>);
}
