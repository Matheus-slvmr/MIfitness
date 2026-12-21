import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-content-center gap-4 bg-ivory px-6 text-center text-ink">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-clay">
        MI Fitness
      </p>
      <h1 className="font-editorial text-4xl">Página não encontrada</h1>
      <p className="max-w-md text-sm text-muted">
        O endereço que você procurou não existe ou foi movido.
      </p>
      <div className="mt-2">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center justify-center bg-clay px-6 text-sm font-semibold text-white hover:bg-ink"
        >
          Voltar para a loja
        </Link>
      </div>
    </div>
  )
}
