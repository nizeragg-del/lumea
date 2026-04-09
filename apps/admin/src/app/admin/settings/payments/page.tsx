'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle2, Loader2, Landmark } from 'lucide-react';
import { Button } from '@shopify/ui';
import { createClient } from '../../../../utils/supabase/client';

export default function PaymentsSettingsPage() {
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function checkStripeStatus() {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/store`, {
                headers: { 'Authorization': `Bearer ${session?.access_token}` }
            });
            if (response.ok) {
              const store = await response.json();
              setIsConnected(!!store.stripe_connect_id);
            }
        } catch (error) {
            console.error('Erro ao verificar status do Stripe:', error);
        } finally {
            setIsLoading(false);
        }
    }
    checkStripeStatus();
  }, [supabase]);

  const handleConnect = async () => {
    setIsLoading(true);
    try {
        const { data: { session } } = await supabase.auth.getSession();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/v1/admin/stripe/onboarding`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${session?.access_token}` }
        });
        if (response.ok) {
          const { url } = await response.json();
          window.location.href = url;
        } else {
          alert('Certifique-se de que a STRIPE_SECRET_KEY foi adicionada ao arquivo .env e o servidor reiniciado.');
          setIsLoading(false);
        }
    } catch (error) {
        console.error('Erro ao iniciar onboarding:', error);
        setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center p-20">
        <Loader2 className="animate-spin text-gray-400" size={32} />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6 animate-in fade-in duration-500">
      <header>
        <h1 className="text-xl font-bold text-gray-900">Pagamentos</h1>
        <p className="text-sm text-gray-500">Configure como você deseja receber o dinheiro das suas vendas.</p>
      </header>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                <CreditCard size={24} />
              </div>
              <div>
                <h2 className="text-md font-bold text-black">Stripe Connect</h2>
                <p className="text-sm text-gray-500">Aceite cartões, PIX e carteiras digitais.</p>
              </div>
            </div>
            {isConnected ? (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
                <CheckCircle2 size={14} />
                Conectado
              </span>
            ) : (
              <Button variant="primary" size="sm" onClick={handleConnect}>Conectar agora</Button>
            )}
          </div>

          {!isConnected && (
            <div className="bg-gray-50 rounded-lg p-4 flex gap-3 border border-gray-100 italic text-xs text-gray-600">
              <Landmark size={18} className="text-gray-400 flex-shrink-0" />
              <p>
                Ao clicar em conectar, você será redirecionado para o Stripe para configurar sua conta bancária e dados fiscais de forma segura.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
