'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { loginAdminAction } from '@/app/actions/admin'

export default function AdminLogin({
  isDefaultPassword,
}: {
  isDefaultPassword: boolean
}) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    startTransition(async () => {
      const result = await loginAdminAction(password, remember)
      if (!result.ok) {
        setError(result.error)
        return
      }
      router.refresh()
    })
  }

  return (
    <div className="grid min-h-screen place-items-center bg-ivory px-5 py-10 text-ink">
      <div className="w-full max-w-md border border-line bg-white p-7 shadow-sm sm:p-9">
        <div className="flex flex-col items-center text-center">
          <div className="relative size-16 overflow-hidden rounded-full border border-line bg-rosewood">
            <Image
              src="/editorial/logo.jpeg"
              alt="MI Fitness"
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-clay">
            Painel Administrativo
          </p>
          <h1 className="mt-1 font-editorial text-3xl">MI Fitness</h1>
          <p className="mt-2 text-sm text-muted">
            Entre com a senha da loja para gerenciar peças, cores, fotos,
            estoque, cupons e configurações.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            name="username"
            autoComplete="username"
            value="admin-mifitness"
            readOnly
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold"
            >
              Senha de acesso
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
                className="min-h-12 w-full border border-line bg-ivory pr-11 pl-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-rosewood hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-4 accent-clay"
            />
            <span>Lembrar meu login neste dispositivo (90 dias)</span>
          </label>

          {error && (
            <p
              role="alert"
              className="border border-[#c98b7b] bg-[#f9ece8] px-3 py-2 text-sm text-[#7a2e1f]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending || !password}
            className="inline-flex min-h-12 w-full items-center justify-center bg-clay px-6 text-sm font-semibold text-white transition-colors hover:bg-ink disabled:bg-[#e8dfd9] disabled:text-muted"
          >
            {pending ? 'Entrando...' : 'Entrar no painel'}
          </button>
        </form>

        {isDefaultPassword && (
          <div className="mt-5 border border-line bg-ivory p-3 text-xs leading-relaxed text-muted">
            <strong className="text-ink">Modo inicial:</strong> a variável{' '}
            <code className="bg-rosewood px-1 py-0.5">ADMIN_PASSWORD</code>{' '}
            ainda não foi definida. Use a senha padrão{' '}
            <code className="bg-rosewood px-1 py-0.5">mifitness2026</code> e
            defina sua senha definitiva no painel do Netlify.
          </div>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-sm text-muted underline underline-offset-4 hover:text-ink"
          >
            ← Voltar para a vitrine
          </Link>
        </div>
      </div>
    </div>
  )
}
