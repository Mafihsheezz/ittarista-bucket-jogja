/** judul + deskripsi halaman (React 19 mengangkat <title>/<meta> ke <head>) */
export function Seo({ title, description }: { title: string; description?: string }) {
  const t = title.includes('Ittarista') ? title : `${title} — Ittarista Bucket Jogja`
  return (
    <>
      <title>{t}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={t} />
    </>
  )
}
