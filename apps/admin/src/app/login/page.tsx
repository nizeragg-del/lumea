'use client';

import React, { useState } from 'react';
import { login } from './actions';
import { Button } from '@shopify/ui';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const result = await login(formData);

    if (result?.error) {
      setError(result.error);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#f6f6f7] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-black text-white rounded-xl mb-4 text-2xl font-bold shadow-lg">
            S
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Bem-vindo ao Shopify</h1>
          <p className="text-gray-500 mt-2 text-sm">Entre na sua conta para gerenciar sua loja</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block ml-1" htmlFor="email">
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-0 transition-all bg-gray-50/50"
              placeholder="seu@email.com"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-400 block ml-1" htmlFor="password">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-black focus:ring-0 transition-all bg-gray-50/50"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm animate-shake">
              {error}
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full py-6 rounded-xl text-lg font-medium shadow-lg hover:shadow-black/20 transition-all">
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>

          <div className="text-center pt-4">
             <button type="button" className="text-sm text-gray-400 hover:text-black transition-colors">
               Esqueceu sua senha?
             </button>
          </div>
        </form>
      </div>
    </div>
  );
}
