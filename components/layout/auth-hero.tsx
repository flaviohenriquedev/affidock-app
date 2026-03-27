type AuthHeroProps = {
  slogan: string
}

export function AuthHero({ slogan }: AuthHeroProps) {
  return (
    <section className="auth-hero-surface relative hidden overflow-hidden md:flex">
      <div className="auth-hero-grid absolute inset-0" />
      <div className="auth-bubble absolute -left-8 top-[14%] size-56 rounded-full bg-secondary/15 blur-3xl" />
      <div className="auth-bubble auth-bubble-delayed absolute right-[8%] top-[62%] size-72 rounded-full bg-secondary/20 blur-3xl" />
      <div className="auth-bubble absolute bottom-[18%] left-[26%] size-44 rounded-full bg-primary-foreground/10 blur-3xl" />

      <div className="relative z-10 flex h-full w-full items-center justify-start p-12 pt-16">
        <div className="max-w-md text-start">
          <h1 className="text-6xl tracking-tight text-foreground">
            <span className="font-normal">affi</span>
            <span className="font-semibold">dock</span>
          </h1>
          <p className="mt-4 text-sm leading-6 text-foreground/80">{slogan}</p>
        </div>
      </div>
    </section>
  )
}

