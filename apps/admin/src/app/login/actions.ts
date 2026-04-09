'use server';

import { createClient } from '../../utils/supabase/server';
import { redirect } from 'next/navigation';

export async function login(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('[Login Error] Supabase Auth Error:', error.message);
      return { error: error.message };
    }
  } catch (err: any) {
    console.error('[Login Error] Critical Fetch Failure:', err);
    return { error: `Erro de conexão (Fetch Failed). Verifique se o Supabase está acessível. Detalhe: ${err?.message || 'Erro desconhecido'}` };
  }

  redirect('/editor');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
