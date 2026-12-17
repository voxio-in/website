// Where an avatar or a product video is shown: a plain square frame in natural colour. Nothing
// is drawn on it, over it or behind it, and it changes with an instant cut.

export default function Stage({ video, still, alt = '', soon }: {
  video?: string | null
  still?: string | null
  alt?: string
  /** What will go here, shown while neither exists. */
  soon: string
}) {
  return (
    <div className="vx-stage">
      {video ? <video key={video} src={video} poster={still ?? undefined} controls playsInline preload="metadata" aria-label={alt || soon} />
        : still ? <img src={still} alt={alt} width={1376} height={768} />
        : <p>{soon}</p>}
    </div>
  )
}
