import React from 'react';
import { Globe, Shield, HelpCircle, Mail } from 'lucide-react';

interface FooterProps {
  settings: {
    copyrightText?: string;
    showSocial?: boolean;
  };
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const copyrightText = settings.copyrightText || `© ${new Date().getFullYear()} Sua Loja Virtual. Todos os direitos reservados.`;

  return (
    <footer className="bg-gray-50 border-t border-gray-200">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="xl:grid xl:grid-cols-3 xl:gap-8">
          <div className="space-y-8">
            <span className="text-lg font-black tracking-tighter">STORE NAME</span>
            <p className="text-sm leading-6 text-gray-600">
              Tornando a sua experiência de compra excepcional através de curadoria e tecnologia.
            </p>
            {settings.showSocial !== false && (
              <div className="flex space-x-6">
                {[Globe, Shield, HelpCircle, Mail].map((Icon, i) => (
                  <a key={i} href="#" className="text-gray-400 hover:text-black transition-colors">
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="mt-16 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0">
            <div className="md:grid md:grid-cols-2 md:gap-8">
              <div>
                <h3 className="text-sm font-bold text-black uppercase tracking-wider">Loja</h3>
                <ul role="list" className="mt-4 space-y-4">
                  {['Produtos', 'Coleções', 'Ofertas', 'Guias'].map((item) => (
                    <li key={item}>
                      <a href="#" className="text-sm leading-6 text-gray-500 hover:text-black transition-colors">{item}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-10 md:mt-0">
                <h3 className="text-sm font-bold text-black uppercase tracking-wider">Suporte</h3>
                <ul role="list" className="mt-4 space-y-4">
                  {['FAQ', 'Envio', 'Devoluções', 'Rastreio'].map((item) => (
                    <li key={item}>
                      <a href="#" className="text-sm leading-6 text-gray-500 hover:text-black transition-colors">{item}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-gray-100 pt-8">
          <p className="text-center text-xs leading-5 text-gray-400">
            {copyrightText}
          </p>
        </div>
      </div>
    </footer>
  );
};
